import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AltaPlaza } from './alta-plaza';

describe('AltaPlaza', () => {
  it('crea la plaza libre en una planta subterránea y confirma la respuesta de la API', async () => {
    TestBed.configureTestingModule({
      imports: [AltaPlaza],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const fixture = TestBed.createComponent(AltaPlaza);
    await fixture.whenStable();

    const pagina: HTMLElement = fixture.nativeElement;
    const datos = { numero: 10, planta: -1, tipo: 'NORMAL' };
    for (const [nombre, valor] of Object.entries(datos)) {
      const input = pagina.querySelector<HTMLInputElement>(`input[name="${nombre}"]`)!;
      input.value = String(valor);
      input.dispatchEvent(new Event('input'));
    }
    pagina.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();

    const http = TestBed.inject(HttpTestingController);
    const peticion = http.expectOne('/api/v1/plazas');
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual({ ...datos, estado: 'LIBRE' });
    peticion.flush({ ...datos, idPlaza: 3, estado: 'LIBRE' }, { status: 201, statusText: 'Created' });
    await fixture.whenStable();

    expect(pagina.querySelector('[role="status"]')?.textContent).toContain('Plaza 10 creada en la planta -1');
    http.verify();
  });
});
