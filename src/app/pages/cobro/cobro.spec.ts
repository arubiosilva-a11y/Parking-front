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

  it('aplica una promoción una sola vez y obtiene el importe recalculado antes de habilitar el cobro', async () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina: HTMLElement = fixture.nativeElement;
    const input = pagina.querySelector<HTMLInputElement>('input[name="matricula"]')!;
    const urlImporte = '/api/v1/tickets/importe?matricula=1234BCD';
    vi.useFakeTimers();
    try {
      input.value = '1234BCD';
      input.dispatchEvent(new Event('input'));
      input.form!.dispatchEvent(new Event('submit', { cancelable: true }));
      await vi.advanceTimersByTimeAsync(0);
      http.expectOne(urlImporte).flush({ importe: 8.5 });
      fixture.detectChanges();

      pagina.querySelector<HTMLButtonElement>('button[aria-controls="promociones-ticket"]')!.click();
      http.expectOne('/api/v1/promociones').flush([
        { idPromocion: 4, nombre: 'Comercio', tipo: 'COMERCIO', minDescuento: 30 },
        { idPromocion: 5, nombre: 'Anterior', tipo: 'GENERAL', minDescuento: 10 },
      ]);
      http.expectOne('/api/v1/tickets?page=0&size=20&matricula=1234BCD&estado=ACTIVO')
        .flush({ content: [{ idTicket: 9 }] });
      http.expectOne('/api/v1/tickets/9').flush({
        idTicket: 9, estado: 'Activo', descuentos: [{ idPromocion: 5, minutos: 10 }],
      });
      fixture.detectChanges();
      await Promise.resolve();
      fixture.detectChanges();

      const selector = pagina.querySelector<HTMLSelectElement>('select[name="idPromocion"]')!;
      const opcion = [...selector.options].find((item) => item.text.includes('Comercio'))!;
      expect(selector.textContent).not.toContain('Anterior');
      selector.value = opcion.value;
      selector.dispatchEvent(new Event('change'));
      const botonCobro = [...pagina.querySelectorAll<HTMLButtonElement>('button[type="submit"]')]
        .find((boton) => boton.textContent.trim() === 'Confirmar cobro')!;
      const cobro = botonCobro.form!;
      selector.form!.dispatchEvent(new Event('submit', { cancelable: true }));
      selector.form!.dispatchEvent(new Event('submit', { cancelable: true }));
      cobro.dispatchEvent(new Event('submit', { cancelable: true }));

      const peticion = http.expectOne('/api/v1/tickets/9/descuentos');
      expect(peticion.request.method).toBe('POST');
      expect(peticion.request.body).toEqual({ idPromocion: 4 });
      http.expectNone('/api/v1/tickets/pago');
      await vi.advanceTimersByTimeAsync(15_000);
      http.expectNone(urlImporte);
      peticion.flush({ idDescuento: 2, idPromocion: 4, minutos: 30 }, { status: 201, statusText: 'Created' });
      fixture.detectChanges();
      expect(pagina.contains(botonCobro)).toBe(false);

      await vi.advanceTimersByTimeAsync(0);
      http.expectOne(urlImporte).flush({ importe: 5.5 });
      fixture.detectChanges();
      expect(pagina.querySelector('app-importe-ticket')?.textContent).toContain('5.50');
      expect(pagina.textContent).toContain('Comercio aplicada');
      expect(pagina.textContent).toContain('No hay más promociones disponibles');
      expect(pagina.textContent).toContain('Confirmar cobro');
      expect(pagina.textContent).toContain('El canje de códigos de cine no está disponible.');
      expect(pagina.querySelector('input[name="codigoCine"]')).toBeNull();
      http.verify();
    } finally {
      fixture.destroy();
      vi.useRealTimers();
    }
  });

  it('reconcilia el detalle y el importe si otro operador ya aplicó la promoción', async () => {
    const http = TestBed.inject(HttpTestingController);
    const pagina: HTMLElement = fixture.nativeElement;
    const input = pagina.querySelector<HTMLInputElement>('input[name="matricula"]')!;
    const urlImporte = '/api/v1/tickets/importe?matricula=1234BCD';
    const urlTickets = '/api/v1/tickets?page=0&size=20&matricula=1234BCD&estado=ACTIVO';
    const promocion = { idPromocion: 4, nombre: 'Comercio', tipo: 'COMERCIO', minDescuento: 30 };
    vi.useFakeTimers();
    try {
      input.value = '1234BCD';
      input.dispatchEvent(new Event('input'));
      input.form!.dispatchEvent(new Event('submit', { cancelable: true }));
      await vi.advanceTimersByTimeAsync(0);
      http.expectOne(urlImporte).flush({ importe: 8.5 });
      fixture.detectChanges();

      pagina.querySelector<HTMLButtonElement>('button[aria-controls="promociones-ticket"]')!.click();
      http.expectOne('/api/v1/promociones').flush([promocion]);
      http.expectOne(urlTickets).flush({ content: [{ idTicket: 9 }] });
      http.expectOne('/api/v1/tickets/9').flush({ idTicket: 9, estado: 'Activo', descuentos: [] });
      fixture.detectChanges();
      await Promise.resolve();
      fixture.detectChanges();

      const selector = pagina.querySelector<HTMLSelectElement>('select[name="idPromocion"]')!;
      selector.value = selector.options[1].value;
      selector.dispatchEvent(new Event('change'));
      selector.form!.dispatchEvent(new Event('submit', { cancelable: true }));
      http.expectOne('/api/v1/tickets/9/descuentos').flush(
        { detail: 'La promoción ya está aplicada a este ticket' }, { status: 409, statusText: 'Conflict' },
      );
      http.expectOne('/api/v1/promociones').flush([promocion]);
      http.expectOne(urlTickets).flush({ content: [{ idTicket: 9 }] });
      http.expectOne('/api/v1/tickets/9').flush({
        idTicket: 9, estado: 'Activo', descuentos: [{ idPromocion: 4, minutos: 30 }],
      });
      await vi.advanceTimersByTimeAsync(0);
      http.expectOne(urlImporte).flush({ importe: 5.5 });
      fixture.detectChanges();

      expect(pagina.querySelector('[role="alert"]')?.textContent).toContain('La promoción ya está aplicada');
      expect(pagina.querySelector('select[name="idPromocion"]')).toBeNull();
      expect(pagina.querySelector('app-importe-ticket')?.textContent).toContain('5.50');
      http.verify();
    } finally {
      fixture.destroy();
      vi.useRealTimers();
    }
  });
});
