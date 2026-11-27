import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Plaza } from '../../models/plaza';
import { ServicioPlazas } from '../../services/plaza';
import { mensajeApi } from '../../utils/error-api';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-alta-plaza',
  templateUrl: './alta-plaza.html',
})
export class AltaPlaza {
  private readonly servicio = inject(ServicioPlazas);
  private readonly destroyRef = inject(DestroyRef);

  protected numero: number | null = null;
  protected planta: number | null = null;
  protected tipo = '';
  protected readonly guardando = signal(false);
  protected readonly error = signal('');
  protected readonly creada = signal<Plaza | null>(null);

  protected guardar(formulario: NgForm): void {
    if (this.guardando()) {
      return;
    }
    this.error.set('');
    this.creada.set(null);
    const { numero, planta } = this;
    const tipo = this.tipo.trim();
    if (numero === null || !Number.isInteger(numero) || numero <= 0 ||
        planta === null || !Number.isInteger(planta) || !tipo) {
      this.error.set('Indica un número de plaza positivo, una planta entera y el tipo de plaza.');
      return;
    }

    this.guardando.set(true);
    this.servicio.crearPlaza({ numero, planta, tipo, estado: 'LIBRE' })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (plaza) => {
          this.creada.set(plaza);
          formulario.resetForm({ numero: null, planta, tipo });
          this.guardando.set(false);
        },
        error: (error: unknown) => {
          this.error.set(mensajeApi(error, 'No se pudo dar de alta la plaza.'));
          this.guardando.set(false);
        },
      });
  }
}
