import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Tarifas } from './tarifas';

describe('Tarifas', () => {
  let fixture: ComponentFixture<Tarifas>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Tarifas],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Tarifas);
    http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('crea la tarifa con el precio decimal y la fecha y hora locales', async () => {
    const pagina: HTMLElement = fixture.nativeElement;
    const datos = { precioMin: 0.075, minCortesia: 0, horasMaximas: 8, fechaAplicacion: '2026-11-28T08:00' };
    for (const [nombre, valor] of Object.entries(datos)) {
      const input = pagina.querySelector<HTMLInputElement>(`input[name="${nombre}"]`)!;
      input.value = String(valor);
      input.dispatchEvent(new Event('input'));
    }
    const formulario = pagina.querySelector('form')!;
    formulario.dispatchEvent(new Event('submit', { cancelable: true }));
    formulario.dispatchEvent(new Event('submit', { cancelable: true }));
    const peticion = http.expectOne('/api/v1/tarifas');
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(datos);
    peticion.flush({ ...datos, idTarifa: 4 }, { status: 201, statusText: 'Created' });
    await fixture.whenStable();
    expect(pagina.querySelector('[role="status"]')?.textContent).toContain('Tarifa nº 4 guardada');
    expect(pagina.querySelector<HTMLInputElement>('input[name="precioMin"]')?.value).toBe('');
  });
});
