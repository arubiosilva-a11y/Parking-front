import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Disponibilidad } from './disponibilidad';

describe('Disponibilidad', () => {
  let component: Disponibilidad;
  let fixture: ComponentFixture<Disponibilidad>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Disponibilidad],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Disponibilidad);
    component = fixture.componentInstance;
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('/api/v1/plazas/disponibilidad').flush([
      { planta: -1, tipo: 'NORMAL', plazasLibres: 4 },
      { planta: -2, tipo: 'MOTO', plazasLibres: 1 },
    ]);
    await fixture.whenStable();
  });

  it('filtra la respuesta agrupada por planta y tipo', async () => {
    expect(component).toBeTruthy();
    const pagina: HTMLElement = fixture.nativeElement;
    const [planta, tipo] = pagina.querySelectorAll('select');
    planta.value = '-2';
    planta.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(pagina.querySelector('tbody')?.textContent).toContain('MOTO');
    expect(pagina.querySelector('tbody')?.textContent).not.toContain('NORMAL');

    tipo.value = 'NORMAL';
    tipo.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(pagina.textContent).toContain('No hay plazas libres para esta selección.');
  });
});
