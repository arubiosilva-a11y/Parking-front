import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { elegirFecha, elegirHora } from '../../components/fecha-hora/fecha-hora.testing';
import { Abonados } from './abonados';

describe('Abonados', () => {
  let fixture: ComponentFixture<Abonados>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Abonados],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Abonados);
    http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.useRealTimers();
    http.verify();
  });

  it('valida el intervalo y conserva los datos si la API rechaza el alta', async () => {
    vi.setSystemTime(new Date(2026, 10, 11));
    const pagina: HTMLElement = fixture.nativeElement;
    const cambiar = (selector: string, valor: string) => {
      const input = pagina.querySelector<HTMLInputElement>(selector)!;
      input.value = valor;
      input.dispatchEvent(new Event('input'));
    };
    cambiar('input[name="nombre"]', '  Ana López  ');
    cambiar('input[name="email"]', 'ana@example.com');
    cambiar('input[name="matricula"]', '1234 bcd');
    await elegirFecha(fixture, 'app-fecha-hora[name="fechaIni"] app-calendario', '28');
    await elegirHora(fixture, 'app-fecha-hora[name="fechaIni"] app-selector-hora', 8, 15);
    await elegirFecha(fixture, 'app-fecha-hora[name="fechaFin"] app-calendario', '27');
    await elegirHora(fixture, 'app-fecha-hora[name="fechaFin"] app-selector-hora', 18, 45);
    const boton = pagina.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    boton.click();
    await fixture.whenStable();
    http.expectNone('/api/v1/abonados');
    expect(pagina.querySelector('[role="alert"]')?.textContent).toContain('posterior o igual');

    await elegirFecha(fixture, 'app-fecha-hora[name="fechaFin"] app-calendario', '28', true);
    boton.click();
    const peticion = http.expectOne('/api/v1/abonados');
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual({
      nombre: 'Ana López', email: 'ana@example.com', matricula: '1234BCD',
      fechaIni: '2026-11-28T08:15', fechaFin: '2026-12-28T18:45',
    });
    peticion.flush({ detail: 'Ya existe un abonado con esa matrícula' }, { status: 409, statusText: 'Conflict' });
    await fixture.whenStable();
    expect(pagina.querySelector('[role="alert"]')?.textContent).toContain('Ya existe un abonado');
    expect(pagina.querySelector<HTMLInputElement>('input[name="matricula"]')?.value).toBe('1234 bcd');
  });

  it('emite un código de activación para el número de abonado solicitado', async () => {
    const pagina: HTMLElement = fixture.nativeElement;
    const abonado = pagina.querySelector<HTMLInputElement>('input[name="idActivacion"]')!;
    abonado.value = '8';
    abonado.dispatchEvent(new Event('input'));
    abonado.form?.querySelector<HTMLButtonElement>('button[type="submit"]')?.click();

    const peticion = http.expectOne('/api/v1/abonados/8/activacion');
    expect(peticion.request.method).toBe('POST');
    const codigo = 'c'.repeat(43);
    peticion.flush({ codigo, expiraEn: '2026-11-28T08:00:00Z' });
    await fixture.whenStable();
    expect(pagina.querySelector<HTMLInputElement>('input[name="codigoEmitido"]')?.value).toBe(codigo);
  });
});
