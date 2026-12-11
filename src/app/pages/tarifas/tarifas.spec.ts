import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { elegirFecha, elegirHora } from '../../components/fecha-hora/fecha-hora.testing';
import { Tarifa } from '../../models/tarifa';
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

  async function responderCatalogo(tarifas: Tarifa[], idTarifaVigente: number | null): Promise<void> {
    http.expectOne({ method: 'GET', url: '/api/v1/tarifas' })
      .flush({ tarifas, idTarifaVigente });
    await fixture.whenStable();
  }

  afterEach(() => {
    vi.useRealTimers();
    http.verify();
  });

  it('crea la tarifa con el precio decimal y la fecha y hora locales', async () => {
    vi.setSystemTime(new Date(2026, 10, 11));
    await responderCatalogo([], null);
    const pagina: HTMLElement = fixture.nativeElement;
    const importes = { precioMin: 0.075, minCortesia: 0, horasMaximas: 8 };
    for (const [nombre, valor] of Object.entries(importes)) {
      const input = pagina.querySelector<HTMLInputElement>(`input[name="${nombre}"]`)!;
      input.value = String(valor);
      input.dispatchEvent(new Event('input'));
    }
    await elegirFecha(fixture, 'app-fecha-hora app-calendario', '28');
    await elegirHora(fixture, 'app-fecha-hora app-selector-hora', 8, 0);
    const datos = { ...importes, fechaAplicacion: '2026-11-28T08:00' };
    const formulario = pagina.querySelector('#nueva-tarifa + form')!;
    formulario.dispatchEvent(new Event('submit', { cancelable: true }));
    formulario.dispatchEvent(new Event('submit', { cancelable: true }));
    const peticion = http.expectOne('/api/v1/tarifas');
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(datos);
    peticion.flush({ ...datos, idTarifa: 4 }, { status: 201, statusText: 'Created' });
    await responderCatalogo([{ ...datos, idTarifa: 4 }], 4);
    expect(pagina.querySelector('[role="status"]')?.textContent).toContain('Tarifa nº 4 guardada');
    expect(pagina.querySelector<HTMLInputElement>('input[name="precioMin"]')?.value).toBe('');
  });

  it('permite elegir una tarifa existente y vuelve a consultar cuál está vigente', async () => {
    const datos = { precioMin: 0.075, minCortesia: 5, horasMaximas: 8, fechaAplicacion: '2026-11-28T08:00' };
    const tarifas = [{ ...datos, idTarifa: 4 }, { ...datos, precioMin: 0.05, idTarifa: 7 }];
    const pagina: HTMLElement = fixture.nativeElement;
    await responderCatalogo(tarifas, 4);

    const selector = pagina.querySelector<HTMLSelectElement>('select[name="tarifa"]')!;
    expect(selector.selectedOptions[0].textContent).toContain('Nº 4');
    selector.selectedIndex = 2;
    selector.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    selector.form!.dispatchEvent(new Event('submit', { cancelable: true }));
    http.expectOne({ method: 'POST', url: '/api/v1/tarifas/7/activacion' })
      .flush(null, { status: 204, statusText: 'No Content' });
    await responderCatalogo(tarifas, 7);

    expect(pagina.querySelector('[aria-labelledby="tarifa-vigente"] p')?.textContent).toContain('Tarifa nº 7');
    expect(pagina.querySelector('select')?.selectedOptions[0].textContent).toContain('Vigente');
  });
});
