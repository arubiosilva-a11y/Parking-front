import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { Cobro } from './cobro';

describe('Cobro', () => {
  let component: Cobro;
  let fixture: ComponentFixture<Cobro>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Cobro],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Cobro);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('refresca el importe, cancela al cambiar de matrícula y confirma un solo cobro', async () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina: HTMLElement = fixture.nativeElement;
    const input = pagina.querySelector<HTMLInputElement>('input[name="matricula"]')!;
    const formulario = pagina.querySelector('form')!;
    vi.useFakeTimers();
    try {
      input.value = '1234BCD';
      input.dispatchEvent(new Event('input'));
      formulario.dispatchEvent(new Event('submit', { cancelable: true }));
      await vi.advanceTimersByTimeAsync(0);
      http.expectOne('/api/v1/tickets/importe?matricula=1234BCD').flush({ importe: 0 });
      await vi.advanceTimersByTimeAsync(15_000);
      const refresco = http.expectOne('/api/v1/tickets/importe?matricula=1234BCD');

      input.value = '5678BCD';
      input.dispatchEvent(new Event('input'));
      expect(refresco.cancelled).toBe(true);
      formulario.dispatchEvent(new Event('submit', { cancelable: true }));
      await vi.advanceTimersByTimeAsync(0);
      http.expectOne('/api/v1/tickets/importe?matricula=5678BCD').flush({ importe: 0 });
      fixture.detectChanges();

      const cobro = pagina.querySelectorAll('form')[1];
      cobro.dispatchEvent(new Event('submit', { cancelable: true }));
      cobro.dispatchEvent(new Event('submit', { cancelable: true }));
      const peticion = http.expectOne('/api/v1/tickets/pago');
      expect(peticion.request.body).toEqual({ matricula: '5678BCD', codigoCine: null });
      peticion.flush({ idTicket: 8, matricula: '5678BCD', importe: 2.25 });
      fixture.detectChanges();
      expect(pagina.textContent).toContain('Cobro registrado para 5678BCD');
      expect(pagina.textContent).toContain('2.25');

      await vi.advanceTimersByTimeAsync(30_000);
      http.verify();
    } finally {
      fixture.destroy();
      vi.useRealTimers();
    }
  });
});
