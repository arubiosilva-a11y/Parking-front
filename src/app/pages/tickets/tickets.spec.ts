import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Tickets } from './tickets';

const ticket = {
  idTicket: 17,
  matricula: '1234BCD',
  horaEntrada: '2026-11-26T09:00:00',
  horaSalida: null,
  minutos: null,
  importe: 0,
  estado: 'Activo',
  idPlaza: 3,
};

const ticketPagado = {
  ...ticket,
  idTicket: 18,
  estado: 'Pagado',
  horaSalida: '2026-11-26T09:30:00',
  minutos: 30,
};

describe('Tickets', () => {
  let fixture: ComponentFixture<Tickets>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Tickets],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Tickets);
    fixture.detectChanges();
    http.expectOne('/api/v1/tickets?page=0&size=20').flush({
      content: [ticket, ticketPagado],
      page: { size: 20, number: 0, totalElements: 21, totalPages: 2 },
    });
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('distingue el importe pendiente de una estancia activa del cobro confirmado de cero euros', async () => {
    const pagina: HTMLElement = fixture.nativeElement;
    const importes = [...pagina.querySelectorAll('tbody .numero')].map((celda) => celda.textContent?.trim());
    expect(importes).toEqual(['Pendiente', '€0.00']);

    pagina.querySelector<HTMLButtonElement>('button[aria-label="Ver detalle del ticket 18"]')!.click();
    http.expectOne('/api/v1/tickets/18').flush({ ...ticketPagado, descuentos: [] });
    await fixture.whenStable();

    const valores = [...pagina.querySelectorAll('.detalle dd')].map((campo) => campo.textContent?.trim());
    expect(valores).toContain('26/11/2026 09:30');
    expect(valores).toContain('30 min');
    expect(valores).toContain('€0.00');
    expect(valores).not.toContain('Pendiente');
  });

  it('normaliza la matrícula y mantiene los filtros al cambiar de página', async () => {
    const pagina: HTMLElement = fixture.nativeElement;
    const matricula = pagina.querySelector<HTMLInputElement>('input[name="matricula"]')!;
    matricula.value = '1234 bcd';
    matricula.dispatchEvent(new Event('input'));
    pagina.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();

    http.expectOne('/api/v1/tickets?page=0&size=20&matricula=1234BCD').flush({
      content: [ticket],
      page: { size: 20, number: 0, totalElements: 21, totalPages: 2 },
    });
    await fixture.whenStable();
    const segundaPagina = pagina.querySelector<HTMLButtonElement>('app-paginador button[aria-label="Página 2 de 2"]')!;
    segundaPagina.focus();
    segundaPagina.click();
    fixture.detectChanges();
    expect(document.activeElement).toBe(segundaPagina);
    http.expectOne('/api/v1/tickets?page=1&size=20&matricula=1234BCD').flush({
      content: [ticket],
      page: { size: 20, number: 1, totalElements: 21, totalPages: 2 },
    });
    await fixture.whenStable();
    expect(pagina.querySelector('app-paginador [aria-current="page"]')).toBe(segundaPagina);

    pagina.querySelector<HTMLButtonElement>('button[aria-label^="Quitar filtro Matrícula"]')!.click();
    http.expectOne('/api/v1/tickets?page=0&size=20').flush({
      content: [ticket, ticketPagado],
      page: { size: 20, number: 0, totalElements: 21, totalPages: 2 },
    });
    await fixture.whenStable();
    expect(pagina.querySelector('.filtros-activos')).toBeNull();
    expect(matricula.value).toBe('');
  });

  it('consulta el detalle y muestra también los descuentos anteriores sin identificador', async () => {
    const pagina: HTMLElement = fixture.nativeElement;
    pagina.querySelector<HTMLButtonElement>('button[aria-label="Ver detalle del ticket 17"]')!.click();
    http.expectOne('/api/v1/tickets/17').flush({
      ...ticket,
      descuentos: [{ idDescuento: null, idPromocion: 4, minutos: 30, aplicadoEn: null }],
    });
    await fixture.whenStable();
    expect(document.activeElement?.id).toBe('titulo-detalle');
    expect(pagina.querySelector('.detalle dl > div:last-child dd')?.textContent?.trim()).toBe('Pendiente');
    expect(pagina.querySelector('.detalle')?.textContent).toContain('Promoción 4 · 30 min');
  });
});
