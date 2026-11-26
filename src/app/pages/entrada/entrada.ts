import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Ticket } from '../../models/ticket';
import { ServicioTickets } from '../../services/ticket';
import { mensajeApi } from '../../utils/error-api';
import { validarMatricula } from '../../utils/matricula';

@Component({
  imports: [FormsModule],
  selector: 'app-entrada',
  styleUrl: './entrada.css',
  templateUrl: './entrada.html',
})
export class Entrada {
  private readonly servicio = inject(ServicioTickets);
  private readonly destroyRef = inject(DestroyRef);

  protected matricula = '';
  protected tipo = 'NORMAL';
  protected readonly guardando = signal(false);
  protected readonly error = signal('');
  protected readonly ticket = signal<Ticket | null>(null);

  protected registrar(): void {
    if (this.guardando()) {
      return;
    }
    this.ticket.set(null);
    this.error.set('');
    const matricula = validarMatricula(this.matricula);
    const tipo = this.tipo.trim();
    if (!matricula || !tipo) {
      this.error.set('Introduce una matrícula española válida y el tipo de plaza.');
      return;
    }

    this.guardando.set(true);
    this.servicio.registrarEntrada(matricula, tipo).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (ticket) => {
        this.ticket.set(ticket);
        this.guardando.set(false);
        this.matricula = '';
      },
      error: (error: unknown) => {
        this.error.set(mensajeApi(error, 'No se pudo registrar la entrada.'));
        this.guardando.set(false);
      },
    });
  }
}
