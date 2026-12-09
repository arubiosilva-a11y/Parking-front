import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { routes } from '../app.routes';
import { enviarToken } from '../interceptors/auth.interceptor';
import { Auth } from './auth';

const CLAVE_SESION = 'parkcontrol.sesion';

describe('Auth', () => {
  beforeEach(() => {
    sessionStorage.removeItem(CLAVE_SESION);
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([enviarToken])),
        provideHttpClientTesting(),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
    sessionStorage.removeItem(CLAVE_SESION);
  });

  it('vuelve a la ruta solicitada, restringe la administración y termina la sesión ante un 401', async () => {
    const harness = await RouterTestingHarness.create('/entrada');
    const router = TestBed.inject(Router);
    const http = TestBed.inject(HttpTestingController);
    const auth = TestBed.inject(Auth);
    expect(router.url).toBe('/login?volver=%2Fentrada');

    const formulario = harness.routeNativeElement!.querySelector('form')!;
    const datos = { email: 'operador@example.com', password: 'clave-de-prueba' };
    for (const [nombre, valor] of Object.entries(datos)) {
      const input = formulario.querySelector<HTMLInputElement>('input[name="' + nombre + '"]')!;
      input.value = valor;
      input.dispatchEvent(new Event('input'));
    }
    formulario.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();

    const login = http.expectOne('/api/v1/auth/login');
    expect(login.request.headers.has('Authorization')).toBe(false);
    expect(login.request.body).toEqual(datos);
    login.flush({ token: 'operador-prueba', tipo: 'Bearer', nombre: 'Eva', rol: 'OPERADOR', expiraEnSegundos: 3600 });
    await harness.fixture.whenStable();
    expect(router.url).toBe('/entrada');
    expect(auth.sesion()?.rol).toBe('OPERADOR');
    expect(sessionStorage.getItem(CLAVE_SESION)).not.toContain(datos.password);
    const publica = http.expectOne('/api/v1/plazas/disponibilidad');
    expect(publica.request.headers.has('Authorization')).toBe(false);
    publica.flush([]);

    await harness.navigateByUrl('/informes');
    expect(router.url).toBe('/');
    http.expectOne('/api/v1/plazas/disponibilidad').flush([]);
    const tarifaPublica = http.expectOne('/api/v1/tarifas/vigente');
    expect(tarifaPublica.request.headers.has('Authorization')).toBe(false);
    tarifaPublica.flush(null, { status: 204, statusText: 'No Content' });

    await harness.navigateByUrl('/entrada');
    http.expectOne('/api/v1/plazas/disponibilidad').flush([]);

    const cliente = TestBed.inject(HttpClient);
    cliente.get('/api/v1/plazas').subscribe({ error: () => {} });
    const protegida = http.expectOne('/api/v1/plazas');
    expect(protegida.request.headers.get('Authorization')).toBe('Bearer operador-prueba');
    protegida.flush({}, { status: 401, statusText: 'Unauthorized' });
    await harness.fixture.whenStable();

    expect(auth.sesion()).toBeNull();
    expect(sessionStorage.getItem(CLAVE_SESION)).toBeNull();
    expect(router.url).toBe('/login');
  });

  it('restaura la sesión de la pestaña y la elimina al caducar', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    try {
      sessionStorage.setItem(CLAVE_SESION, JSON.stringify({
        token: 'abonado-prueba', rol: 'ABONADO', nombre: 'Ana', expiraEn: Date.now() + 5000,
      }));
      const auth = TestBed.inject(Auth);
      expect(auth.obtenerSesionVigente()?.rol).toBe('ABONADO');
      await vi.advanceTimersByTimeAsync(5000);
      expect(auth.sesion()).toBeNull();
      expect(sessionStorage.getItem(CLAVE_SESION)).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
