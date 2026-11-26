import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { catchError, exhaustMap, map, of, Subscription, timer } from 'rxjs';
import { Ticket } from '../../models/ticket';
import { ServicioTickets } from '../../services/ticket';
import { mensajeApi } from '../../utils/error-api';
import { validarMatricula } from '../../utils/matricula';
import { ImporteTicket } from '../importe-ticket/importe-ticket';

const INTERVALO_CONSULTA_MS = 15_000;

@Component({
  imports: [CurrencyPipe, FormsModule, ImporteTicket],
  selector: 'app-cobro',
  styleUrl: './cobro.css',
  templateUrl: './cobro.html',
})
export class Cobro {
  private readonly servicio = inject(ServicioTickets);
  private readonly destroyRef = inject(DestroyRef);
  private consulta?: Subscription;
  private matriculaConsultada: string | null = null;

  protected matricula = '';
  protected codigoCine = '';
  protected readonly importe = signal<number | null>(null);
  protected readonly recibo = signal<Ticket | null>(null);
  protected readonly consultando = signal(false);
  protected readonly cobrando = signal(false);
  protected readonly errorConsulta = signal('');
  protected readonly errorCobro = signal('');

  protected cambiarMatricula(valor: string): void {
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
    if (this.cobrando()) {
      return;
    }
    const matricula = validarMatricula(this.matricula);
    if (!matricula) {
      this.errorConsulta.set('Introduce una matrícula española válida.');
      return;
    }
    this.errorCobro.set('');
    this.recibo.set(null);
    this.iniciarConsulta(matricula);
  }

  protected cobrar(): void {
    const matricula = this.matriculaConsultada;
    if (!matricula || this.importe() === null || this.cobrando()) {
      return;
    }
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
