import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import localeEs from '@angular/common/locales/es';
import { LOCALE_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Inicio } from './inicio';

const disponibilidad = [
  { planta: 0, tipo: 'GENERAL', plazasLibres: 3 },
  { planta: -1, tipo: 'GENERAL', plazasLibres: 5 },
];
const tarifa = {
  idTarifa: 1,
  precioMin: 0.075,
  minCortesia: 10,
  horasMaximas: 8,
  fechaAplicacion: '2026-01-01T00:00:00',
};

describe('Inicio', () => {
  let fixture: ComponentFixture<Inicio>;
  let http: HttpTestingController;
  let portada: HTMLElement;

  beforeEach(async () => {
    registerLocaleData(localeEs);
    await TestBed.configureTestingModule({
      imports: [Inicio],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: LOCALE_ID, useValue: 'es-ES' },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Inicio);
    portada = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
  });

  function comprobarEnlacesPublicos(): void {
    expect(portada.querySelector('a[href="/disponibilidad"]')?.textContent).toBe('Ver plazas libres');
    expect(portada.querySelector('a[href="/tarifa-vigente"]')?.textContent).toBe('Consultar tarifa');
  }

  it('muestra el total de plazas libres, el precio por minuto y los minutos de cortesía', () => {
    expect(portada.textContent).toContain('Consultando las plazas libres…');
    expect(portada.textContent).toContain('Consultando la tarifa…');
    comprobarEnlacesPublicos();

    http.expectOne({ method: 'GET', url: '/api/v1/plazas/disponibilidad' }).flush(disponibilidad);
    fixture.detectChanges();
    expect(portada.textContent).toContain('8 plazas libres');
    expect(portada.textContent).toContain('Consultando la tarifa…');
    expect(portada.textContent).not.toContain('Consultando las plazas libres…');

    http.expectOne({ method: 'GET', url: '/api/v1/tarifas/vigente' }).flush(tarifa);
    fixture.detectChanges();
    expect(portada.textContent).toContain('Precio por minuto');
    expect(portada.textContent).toContain('0,075\u00a0€');
    expect(portada.textContent).toContain('Minutos de cortesía');
    expect(portada.textContent).toContain('10 min');
    comprobarEnlacesPublicos();
  });

  it.each([
    { caso: 'no hay filas', filas: [] },
    { caso: 'todas las plazas están ocupadas', filas: [{ planta: 0, tipo: 'GENERAL', plazasLibres: 0 }] },
  ])('muestra cero plazas libres cuando $caso', ({ filas }) => {
    http.expectOne('/api/v1/plazas/disponibilidad').flush(filas);
    http.expectOne('/api/v1/tarifas/vigente').flush(tarifa);
    fixture.detectChanges();
    expect(portada.textContent).toContain('0 plazas libres');
    comprobarEnlacesPublicos();
  });

  it.each([
    { status: 204, statusText: 'No Content' },
    { status: 404, statusText: 'Not Found' },
  ])('muestra que no hay tarifa vigente cuando el servicio devuelve $status', (respuesta) => {
    http.expectOne('/api/v1/plazas/disponibilidad').flush(disponibilidad);
    http.expectOne('/api/v1/tarifas/vigente').flush(null, respuesta);
    fixture.detectChanges();
    expect(portada.textContent).toContain('8 plazas libres');
    expect(portada.textContent).toContain('No hay una tarifa vigente.');
    expect(portada.querySelector('.error')).toBeNull();
    comprobarEnlacesPublicos();
  });

  it('mantiene la consulta de tarifa cuando falla la disponibilidad', () => {
    http.expectOne('/api/v1/plazas/disponibilidad').flush(null, { status: 500, statusText: 'Error' });
    fixture.detectChanges();
    expect(portada.querySelector('.error')?.textContent).toContain('No se pudo consultar la disponibilidad.');
    expect(portada.textContent).toContain('Consultando la tarifa…');

    http.expectOne('/api/v1/tarifas/vigente').flush(tarifa);
    fixture.detectChanges();
    expect(portada.textContent).toContain('10 min');
    comprobarEnlacesPublicos();
  });

  it('mantiene la consulta de disponibilidad cuando falla la tarifa', () => {
    http.expectOne('/api/v1/tarifas/vigente').flush(null, { status: 500, statusText: 'Error' });
    fixture.detectChanges();
    expect(portada.querySelector('.error')?.textContent).toContain('No se pudo consultar la tarifa vigente.');
    expect(portada.textContent).toContain('Consultando las plazas libres…');

    http.expectOne('/api/v1/plazas/disponibilidad').flush(disponibilidad);
    fixture.detectChanges();
    expect(portada.textContent).toContain('8 plazas libres');
    comprobarEnlacesPublicos();
  });

  it('indica que la dirección es un ejemplo y enlaza a la calle en Google Maps', () => {
    http.expectOne('/api/v1/plazas/disponibilidad').flush(disponibilidad);
    http.expectOne('/api/v1/tarifas/vigente').flush(tarifa);
    fixture.detectChanges();
    const ubicacion = portada.querySelector('section[aria-labelledby="como-llegar"]')!;
    expect(ubicacion.textContent).toContain('Calle Calatrava, 12, Sevilla');
    expect(ubicacion.textContent).toContain('El número 12 es una referencia de ejemplo.');
    const mapa = ubicacion.querySelector('a')!;
    expect(mapa.textContent?.trim()).toBe('Ver Calle Calatrava en el mapa');
    const destino = new URL(mapa.href);
    expect(destino.origin + destino.pathname).toBe('https://www.google.com/maps/search/');
    expect(destino.searchParams.get('api')).toBe('1');
    expect(destino.searchParams.get('query')).toBe('Calle Calatrava, Sevilla');
  });
});
