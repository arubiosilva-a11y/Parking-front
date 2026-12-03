import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Ticket } from '../../models/ticket';
import { ServicioPlazas } from '../../services/plaza';
import { ServicioTickets } from '../../services/ticket';
import { mensajeApi } from '../../utils/error-api';
import { validarMatricula } from '../../utils/matricula';

@Component({
  imports: [FormsModule],
  selector: 'app-entrada',
  styleUrl: './entrada.scss',
  templateUrl: './entrada.html',
})
export class Entrada implements OnInit {
  private readonly servicio = inject(ServicioTickets);
  private readonly plazas = inject(ServicioPlazas);
  private readonly destroyRef = inject(DestroyRef);

  protected matricula = '';
  protected tipo = 'NORMAL';
  protected readonly tipos = signal<string[]>([]);
  protected readonly cargandoTipos = signal(false);
  protected readonly errorTipos = signal('');
  protected readonly guardando = signal(false);
  protected readonly error = signal('');
  protected readonly ticket = signal<Ticket | null>(null);

  ngOnInit(): void {
    this.cargarTipos();
  }

  protected cargarTipos(): void {
    if (this.cargandoTipos() || this.guardando()) {
      return;
    }
    this.cargandoTipos.set(true);
    this.errorTipos.set('');
    this.plazas.obtenerDisponibilidad().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (disponibilidad) => {
        const tipos = [...new Set(disponibilidad
          .filter((fila) => fila.plazasLibres > 0)
          .map((fila) => fila.tipo))].sort((a, b) => a.localeCompare(b, 'es'));
        this.tipos.set(tipos);
        if (!tipos.includes(this.tipo)) {
          this.tipo = '';
        }
        this.cargandoTipos.set(false);
      },
      error: (error: unknown) => {
        this.errorTipos.set(mensajeApi(error, 'No se pudieron consultar los tipos de plaza disponibles.'));
        this.cargandoTipos.set(false);
      },
    });
  }

  protected registrar(): void {
    if (this.guardando() || this.cargandoTipos() || this.errorTipos() || !this.tipos().length) {
      return;
    }
    this.ticket.set(null);
    this.error.set('');
    const matricula = validarMatricula(this.matricula);
    const tipo = this.tipo;
    if (!matricula || !this.tipos().includes(tipo)) {
      this.error.set('Introduce una matrícula española válida y el tipo de plaza.');
      return;
    }

    this.guardando.set(true);
    this.servicio.registrarEntrada(matricula, tipo).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (ticket) => {
        this.ticket.set(ticket);
        this.guardando.set(false);
        this.matricula = '';
        this.cargarTipos();
      },
      error: (error: unknown) => {
        this.error.set(mensajeApi(error, 'No se pudo registrar la entrada.'));
        this.guardando.set(false);
        if (error instanceof HttpErrorResponse && error.status === 422) {
          this.cargarTipos();
        }
      },
    });
  }
}
