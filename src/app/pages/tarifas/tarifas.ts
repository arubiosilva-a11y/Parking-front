import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { Tarifa } from '../../models/tarifa';
import { ServicioTarifas } from '../../services/tarifa';
import { mensajeApi } from '../../utils/error-api';

@Component({
  imports: [CurrencyPipe, DatePipe, FormsModule],
  selector: 'app-tarifas',
  styleUrl: './tarifas.scss',
  templateUrl: './tarifas.html',
})
export class Tarifas {
  private readonly servicio = inject(ServicioTarifas);
  private readonly destroyRef = inject(DestroyRef);

  protected precioMin: number | null = null;
  protected minCortesia: number | null = 0;
  protected horasMaximas: number | null = null;
  protected fechaAplicacion = '';
  protected readonly guardando = signal(false);
  protected readonly error = signal('');
  protected readonly creada = signal<Tarifa | null>(null);

  protected guardar(formulario: NgForm): void {
    if (this.guardando()) {
      return;
    }
    this.error.set('');
    this.creada.set(null);
    const { precioMin, minCortesia, horasMaximas, fechaAplicacion } = this;
    if (precioMin === null || !Number.isFinite(precioMin) || precioMin <= 0) {
      this.error.set('El precio por minuto debe ser mayor que cero.');
      return;
    }
    if (minCortesia === null || !Number.isInteger(minCortesia) || minCortesia < 0 ||
        horasMaximas === null || !Number.isInteger(horasMaximas) || horasMaximas <= 0) {
      this.error.set('Introduce minutos de cortesía sin decimales y un máximo de horas entero y positivo.');
      return;
    }
    if (!fechaAplicacion) {
      this.error.set('Indica la fecha y hora de aplicación.');
      return;
    }

    this.guardando.set(true);
    this.servicio.crear({ precioMin, minCortesia, horasMaximas, fechaAplicacion })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (tarifa) => {
          this.creada.set(tarifa);
          formulario.resetForm({ precioMin: null, minCortesia: 0, horasMaximas: null, fechaAplicacion: '' });
          this.guardando.set(false);
        },
        error: (error: unknown) => {
          this.error.set(mensajeApi(error, 'No se pudo guardar la tarifa.'));
          this.guardando.set(false);
        },
      });
  }
}
