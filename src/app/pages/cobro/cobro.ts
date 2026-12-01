import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { catchError, exhaustMap, forkJoin, map, of, Subscription, switchMap, timer } from 'rxjs';
import { Promocion } from '../../models/promocion';
import { DetalleTicket, Ticket } from '../../models/ticket';
import { ServicioPromociones } from '../../services/promocion';
import { ServicioTickets } from '../../services/ticket';
import { mensajeApi } from '../../utils/error-api';
import { validarMatricula } from '../../utils/matricula';
import { ImporteTicket } from '../importe-ticket/importe-ticket';

const INTERVALO_CONSULTA_MS = 15_000;

@Component({
  imports: [CurrencyPipe, DecimalPipe, FormsModule, ImporteTicket],
  selector: 'app-cobro',
  styleUrl: './cobro.css',
  templateUrl: './cobro.html',
})
export class Cobro {
  private readonly servicio = inject(ServicioTickets);
  private readonly catalogo = inject(ServicioPromociones);
  private readonly destroyRef = inject(DestroyRef);
  private consulta?: Subscription;
  private consultaPromociones?: Subscription;
  private matriculaConsultada: string | null = null;
  private readonly promociones = signal<Promocion[]>([]);
  private readonly ticketPromocion = signal<DetalleTicket | null>(null);

  protected matricula = '';
  protected codigoCine = '';
  protected idPromocion: number | null = null;
  protected readonly importe = signal<number | null>(null);
  protected readonly recibo = signal<Ticket | null>(null);
  protected readonly consultando = signal(false);
  protected readonly cobrando = signal(false);
  protected readonly errorConsulta = signal('');
  protected readonly errorCobro = signal('');
  protected readonly promocionesAbiertas = signal(false);
  protected readonly cargandoPromociones = signal(false);
  protected readonly aplicandoPromocion = signal(false);
  protected readonly errorCargaPromociones = signal('');
  protected readonly errorPromocion = signal('');
  protected readonly promocionAplicada = signal<{ nombre: string; minutos: number } | null>(null);
  protected readonly promocionesDisponibles = computed(() => {
    const aplicadas = new Set(this.ticketPromocion()?.descuentos.map(({ idPromocion }) => idPromocion));
    return this.promociones().filter(({ idPromocion }) => !aplicadas.has(idPromocion));
  });

  protected cambiarMatricula(valor: string): void {
    if (this.cobrando() || this.aplicandoPromocion()) {
      return;
    }
    this.cerrarPromociones();
    this.matricula = valor;
    this.detenerConsulta();
    this.matriculaConsultada = null;
    this.importe.set(null);
    this.recibo.set(null);
    this.errorConsulta.set('');
    this.errorCobro.set('');
    this.codigoCine = '';
  }

  protected consultar(): void {
    if (this.cobrando() || this.aplicandoPromocion()) {
      return;
    }
    const matricula = validarMatricula(this.matricula);
    if (!matricula) {
      this.errorConsulta.set('Introduce una matrícula española válida.');
      return;
    }
    this.cerrarPromociones();
    this.errorCobro.set('');
    this.recibo.set(null);
    this.iniciarConsulta(matricula);
  }

  protected cobrar(): void {
    const matricula = this.matriculaConsultada;
    if (!matricula || this.importe() === null || this.cobrando() || this.aplicandoPromocion()) {
      return;
    }
    this.cerrarPromociones();
    this.detenerConsulta();
    this.importe.set(null);
    this.errorCobro.set('');
    this.cobrando.set(true);
    this.servicio.pagar(matricula, this.codigoCine.trim())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (ticket) => {
          this.recibo.set(ticket);
          this.codigoCine = '';
          this.cobrando.set(false);
        },
        error: (error: unknown) => {
          this.errorCobro.set(mensajeApi(error, 'No se pudo confirmar el cobro. Consulta de nuevo el ticket.'));
          this.cobrando.set(false);
          if (error instanceof HttpErrorResponse && error.status === 422) {
            this.iniciarConsulta(matricula);
          }
        },
      });
  }

  protected cargarPromociones(): void {
    const matricula = this.matriculaConsultada;
    if (!matricula || this.cobrando() || this.aplicandoPromocion() || this.cargandoPromociones()) {
      return;
    }
    this.promocionesAbiertas.set(true);
    this.cargandoPromociones.set(true);
    this.errorCargaPromociones.set('');
    this.ticketPromocion.set(null);
    this.idPromocion = null;

    const ticket = this.servicio.listar({ matricula, estado: 'ACTIVO' }, 0).pipe(
      switchMap(({ content }) => content.length === 1
        ? this.servicio.consultarDetalle(content[0].idTicket)
        : of(null)),
    );
    this.consultaPromociones = forkJoin({ promociones: this.catalogo.listar(), ticket })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ promociones, ticket }) => {
          if (ticket?.estado.toUpperCase() === 'ACTIVO') {
            this.ticketPromocion.set(ticket);
            this.promociones.set(promociones);
          } else {
            this.errorCargaPromociones.set('No se encontró un ticket activo único para esta matrícula.');
          }
          this.cargandoPromociones.set(false);
        },
        error: (error: unknown) => {
          this.errorCargaPromociones.set(mensajeApi(error, 'No se pudieron cargar las promociones del ticket.'));
          this.cargandoPromociones.set(false);
        },
      });
  }

  protected cerrarPromociones(): void {
    this.consultaPromociones?.unsubscribe();
    this.consultaPromociones = undefined;
    this.promocionesAbiertas.set(false);
    this.cargandoPromociones.set(false);
    this.errorCargaPromociones.set('');
    this.errorPromocion.set('');
    this.promocionAplicada.set(null);
    this.ticketPromocion.set(null);
    this.promociones.set([]);
    this.idPromocion = null;
  }

  protected aplicarPromocion(): void {
    const matricula = this.matriculaConsultada;
    const ticket = this.ticketPromocion();
    const promocion = this.promocionesDisponibles().find(({ idPromocion }) => idPromocion === this.idPromocion);
    if (!matricula || !ticket || !promocion || this.importe() === null ||
        this.cobrando() || this.aplicandoPromocion()) {
      return;
    }

    this.detenerConsulta();
    this.importe.set(null);
    this.aplicandoPromocion.set(true);
    this.promocionAplicada.set(null);
    this.errorPromocion.set('');

    this.servicio.aplicarDescuento(ticket.idTicket, promocion.idPromocion)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (descuento) => {
          this.ticketPromocion.set({ ...ticket, descuentos: [...ticket.descuentos, descuento] });
          this.idPromocion = null;
          this.promocionAplicada.set({ nombre: promocion.nombre, minutos: descuento.minutos });
          this.aplicandoPromocion.set(false);
          this.iniciarConsulta(matricula);
        },
        error: (error: unknown) => {
          this.errorPromocion.set(mensajeApi(error, 'No se pudo confirmar si se aplicó la promoción.'));
          this.aplicandoPromocion.set(false);
          this.cargarPromociones();
          this.iniciarConsulta(matricula);
        },
      });
  }

  private iniciarConsulta(matricula: string): void {
    this.detenerConsulta();
    this.matriculaConsultada = matricula;
    this.importe.set(null);
    this.errorConsulta.set('');
    this.consultando.set(true);
    this.consulta = timer(0, INTERVALO_CONSULTA_MS).pipe(
      exhaustMap(() => this.servicio.consultarImporte(matricula).pipe(
        map(({ importe }) => ({ importe })),
        catchError((error: unknown) => of({ error })),
      )),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe((resultado) => {
      this.consultando.set(false);
      if ('importe' in resultado) {
        this.importe.set(resultado.importe);
        this.errorConsulta.set('');
        return;
      }

      this.importe.set(null);
      this.errorConsulta.set(mensajeApi(resultado.error, 'No se pudo consultar el importe.'));
      if (resultado.error instanceof HttpErrorResponse && resultado.error.status === 404) {
        this.detenerConsulta();
      }
    });
  }

  private detenerConsulta(): void {
    this.consulta?.unsubscribe();
    this.consulta = undefined;
    this.consultando.set(false);
  }
}
