import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TarifaVigente } from './tarifa-vigente';

describe('TarifaVigente', () => {
  let component: TarifaVigente;
  let fixture: ComponentFixture<TarifaVigente>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TarifaVigente],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(TarifaVigente);
    component = fixture.componentInstance;
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('/api/v1/tarifas/vigente').flush({
      idTarifa: 1,
      precioMin: 0.05,
      minCortesia: 10,
      horasMaximas: 8,
      fechaAplicacion: '2026-01-01T00:00:00',
    });
    await fixture.whenStable();
  });

  it('muestra las condiciones de la tarifa vigente', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('10 min');
  });
});
