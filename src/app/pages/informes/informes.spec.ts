import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { elegirFecha } from '../../components/fecha-hora/fecha-hora.testing';
import { Informes } from './informes';

describe('Informes', () => {
  let fixture: ComponentFixture<Informes>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Informes],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Informes);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/api/v1/informes/ocupacion').flush([
      { planta: -1, totalPlazas: 4, plazasOcupadas: 1, porcentajeOcupacion: 25, estanciaMediaMinutos: 40 },
    ]);
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.useRealTimers();
    http.verify();
  });

  it('consulta la recaudación por fechas y mantiene visible la ocupación de cada planta', async () => {
    vi.setSystemTime(new Date(2026, 10, 11));
    const pagina: HTMLElement = fixture.nativeElement;
    await elegirFecha(fixture, 'app-calendario[name="desde"]', '26');
    await elegirFecha(fixture, 'app-calendario[name="hasta"]', '27');
    pagina.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    http.expectOne('/api/v1/informes/recaudacion?desde=2026-11-26&hasta=2026-11-27').flush([
      { fecha: '2026-11-26', total: 8 },
      { fecha: '2026-11-27', total: 7.25 },
    ]);
    await fixture.whenStable();
    expect(pagina.textContent).toContain('15.25');
    expect(pagina.textContent).toContain('25 %');
    expect(pagina.textContent).toContain('40 min');
  });
});
