import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AltaPlaza } from './alta-plaza';

describe('AltaPlaza', () => {
  it('propone el siguiente número de cada planta y lo avanza al crear una plaza', async () => {
    TestBed.configureTestingModule({
      imports: [AltaPlaza],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const fixture = TestBed.createComponent(AltaPlaza);
    await fixture.whenStable();

    const pagina: HTMLElement = fixture.nativeElement;
    const http = TestBed.inject(HttpTestingController);
    const datos = { numero: 16, planta: -1, tipo: 'ELECTRICA' };
    const existentes = [
      { idPlaza: 1, numero: 15, planta: -1, tipo: 'NORMAL', estado: 'OCUPADO' },
      { idPlaza: 2, numero: 3, planta: -1, tipo: 'NORMAL', estado: 'LIBRE' },
      { idPlaza: 3, numero: 20, planta: -2, tipo: 'PMR', estado: 'BLOQUEADA' },
    ];
    http.expectOne({ method: 'GET', url: '/api/v1/plazas' }).flush(existentes);
    await fixture.whenStable();

    const planta = pagina.querySelector<HTMLSelectElement>('select[name="planta"]')!;
    const numero = pagina.querySelector<HTMLInputElement>('input[name="numero"]')!;
    expect(numero.readOnly).toBe(true);
    expect(Array.from(planta.options, (opcion) => opcion.textContent?.trim()))
      .toEqual(['Selecciona una planta', 'Planta -1', 'Planta -2', 'Planta -3']);
    for (const [indice, siguiente] of [[2, '21'], [3, '1'], [1, '16']] as const) {
      planta.selectedIndex = indice;
      planta.dispatchEvent(new Event('change'));
      await fixture.whenStable();
      expect(numero.value).toBe(siguiente);
    }

    const selector = pagina.querySelector<HTMLSelectElement>('select[name="tipo"]')!;
    expect(Array.from(selector.options, (opcion) => opcion.value)).toEqual(['', 'NORMAL', 'ELECTRICA', 'PMR']);
    selector.value = datos.tipo;
    selector.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    pagina.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();

    const peticion = http.expectOne({ method: 'POST', url: '/api/v1/plazas' });
    expect(peticion.request.body).toEqual({ ...datos, estado: 'LIBRE' });
    const creada = { ...datos, idPlaza: 4, estado: 'LIBRE' };
    peticion.flush(creada, { status: 201, statusText: 'Created' });
    await fixture.whenStable();

    expect(pagina.querySelector('[role="status"]')?.textContent).toContain('Plaza 16 creada en la planta -1');
    expect(numero.value).toBe('17');

    pagina.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    http.expectOne({ method: 'POST', url: '/api/v1/plazas' })
      .flush({ detail: 'Otra alta ha ocupado ese número.' }, { status: 409, statusText: 'Conflict' });
    http.expectOne({ method: 'GET', url: '/api/v1/plazas' })
      .flush([...existentes, creada, { ...creada, idPlaza: 5, numero: 17 }]);
    await fixture.whenStable();
    expect(numero.value).toBe('18');
    http.verify();
  });
});
