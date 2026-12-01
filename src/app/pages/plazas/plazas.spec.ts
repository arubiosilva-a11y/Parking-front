import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Plazas } from './plazas';

describe('Plazas', () => {
  let fixture: ComponentFixture<Plazas>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Plazas],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Plazas);
    fixture.detectChanges();
    http.expectOne('/api/v1/plazas').flush([
      { idPlaza: 1, numero: 7, planta: -1, tipo: 'NORMAL', estado: 'LIBRE' },
      { idPlaza: 2, numero: 8, planta: -2, tipo: 'MOTO', estado: 'OCUPADO' },
    ]);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('filtra por planta y usa el estado confirmado por la API al bloquear', async () => {
    const pagina: HTMLElement = fixture.nativeElement;
    expect(pagina.querySelector('[data-estado="OCUPADO"] button')).toBeNull();
    const filtro = pagina.querySelector('select')!;
    filtro.value = '-1';
    filtro.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(pagina.querySelector('[data-estado="OCUPADO"]')).toBeNull();

    pagina.querySelector<HTMLButtonElement>('button[aria-label^="Bloquear plaza 7"]')!.click();
    const peticion = http.expectOne('/api/v1/plazas/1/estado');
    expect(peticion.request.method).toBe('PATCH');
    expect(peticion.request.body).toEqual({ estado: 'BLOQUEADA' });
    peticion.flush({ idPlaza: 1, numero: 7, planta: -1, tipo: 'NORMAL', estado: 'BLOQUEADA' });
    await fixture.whenStable();
    expect(pagina.querySelector('[data-estado="BLOQUEADA"]')?.textContent).toContain('Desbloquear');
  });

  it('pagina las plazas en la interfaz y vuelve a la primera página al cambiar un filtro', async () => {
    const pagina: HTMLElement = fixture.nativeElement;
    [...pagina.querySelectorAll('button')].find((boton) => boton.textContent?.trim() === 'Actualizar')!.click();
    http.expectOne('/api/v1/plazas').flush(Array.from({ length: 25 }, (_, indice) => ({
      idPlaza: indice + 1, numero: indice + 1, planta: -1,
      tipo: indice === 24 ? 'MOTO' : 'NORMAL', estado: 'LIBRE',
    })));
    await fixture.whenStable();
    expect(pagina.querySelectorAll('.mapa li')).toHaveLength(24);

    pagina.querySelector<HTMLButtonElement>('app-paginador li:last-child button')!.click();
    await fixture.whenStable();
    expect(pagina.querySelector('.mapa')?.textContent).toContain('Plaza 25');
    expect(pagina.querySelectorAll('.mapa li')).toHaveLength(1);

    const tipo = pagina.querySelectorAll('select')[1];
    tipo.value = 'NORMAL';
    tipo.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(pagina.querySelectorAll('.mapa li')).toHaveLength(24);
    expect(pagina.querySelector('app-paginador nav')).toBeNull();
  });
});
