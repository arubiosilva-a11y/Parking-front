import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Entrada } from './entrada';

describe('Entrada', () => {
  let fixture: ComponentFixture<Entrada>;
  let http: HttpTestingController;
  let pagina: HTMLElement;
  const disponibilidad = '/api/v1/plazas/disponibilidad';
  const registro = '/api/v1/tickets/entrada';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Entrada],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Entrada);
    pagina = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  function enviarMatricula(): void {
    const input = pagina.querySelector<HTMLInputElement>('input[name="matricula"]')!;
    input.value = '1234 bcd';
    input.dispatchEvent(new Event('input'));
    pagina.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
  }

  it('agrupa los tipos libres y actualiza el selector tras usar la última plaza de un tipo', async () => {
    http.expectOne(disponibilidad).flush([
      { planta: -1, tipo: 'NORMAL', plazasLibres: 1 },
      { planta: -1, tipo: 'Moto', plazasLibres: 1 },
      { planta: -2, tipo: 'Moto', plazasLibres: 3 },
      { planta: -2, tipo: 'Eléctrica', plazasLibres: 0 },
    ]);
    await fixture.whenStable();

    const selector = pagina.querySelector<HTMLSelectElement>('select[name="tipo"]')!;
    expect([...selector.options].map((opcion) => opcion.value)).toEqual(['', 'Moto', 'NORMAL']);
    expect(selector.value).toBe('NORMAL');
    selector.value = 'Moto';
    selector.dispatchEvent(new Event('change'));
    enviarMatricula();

    const peticion = http.expectOne(registro);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual({ matricula: '1234BCD', tipo: 'Moto' });
    peticion.flush({ idTicket: 10, idPlaza: 8, matricula: '1234BCD' });
    http.expectOne(disponibilidad).flush([{ planta: -1, tipo: 'NORMAL', plazasLibres: 1 }]);
    await fixture.whenStable();

    expect(pagina.querySelector('.exito')?.textContent).toContain('ID 8');
    expect([...selector.options].map((opcion) => opcion.value)).toEqual(['', 'NORMAL']);
    expect(selector.value).toBe('');
    expect(pagina.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(true);
  });

  it('mantiene el formulario bloqueado si no hay plazas y permite volver a consultar', async () => {
    http.expectOne(disponibilidad).flush([]);
    await fixture.whenStable();
    expect(pagina.textContent).toContain('No hay plazas libres');
    expect(pagina.querySelector<HTMLSelectElement>('select')!.disabled).toBe(true);
    enviarMatricula();
    http.expectNone(registro);

    pagina.querySelector<HTMLButtonElement>('button[type="button"]')!.click();
    http.expectOne(disponibilidad).flush([{ planta: -1, tipo: 'NORMAL', plazasLibres: 2 }]);
    await fixture.whenStable();
    expect(pagina.querySelector<HTMLSelectElement>('select')!.disabled).toBe(false);
  });

  it('actualiza los tipos si Spring rechaza una entrada por falta de plazas', async () => {
    http.expectOne(disponibilidad).flush([{ planta: -1, tipo: 'NORMAL', plazasLibres: 1 }]);
    await fixture.whenStable();
    enviarMatricula();
    http.expectOne(registro).flush({ detail: 'No hay plazas libres del tipo solicitado' }, {
      status: 422, statusText: 'Unprocessable Content',
    });
    http.expectOne(disponibilidad).flush([{ planta: -1, tipo: 'Moto', plazasLibres: 1 }]);
    await fixture.whenStable();

    expect(pagina.querySelector('[role="alert"]')?.textContent).toContain('No hay plazas libres del tipo solicitado');
    expect(pagina.querySelector<HTMLSelectElement>('select')!.value).toBe('');
  });

  it('permite reintentar una carga de disponibilidad fallida', async () => {
    http.expectOne(disponibilidad).flush(null, { status: 503, statusText: 'Service Unavailable' });
    await fixture.whenStable();
    expect(pagina.querySelector('[role="alert"]')?.textContent).toContain('No se pudieron consultar');
    expect(pagina.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(true);

    pagina.querySelector<HTMLButtonElement>('button[type="button"]')!.click();
    http.expectOne(disponibilidad).flush([{ planta: -1, tipo: 'NORMAL', plazasLibres: 2 }]);
    await fixture.whenStable();
    expect(pagina.querySelector('[role="alert"]')).toBeNull();
    expect(pagina.querySelector<HTMLSelectElement>('select')!.value).toBe('NORMAL');
  });
});
