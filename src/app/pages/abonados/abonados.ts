import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { Abonado } from '../../models/abonado';
import { ServicioAbonados } from '../../services/abonado';
import { mensajeApi } from '../../utils/error-api';
import { validarMatricula } from '../../utils/matricula';

@Component({
  imports: [FormsModule],
  selector: 'app-abonados',
  styleUrl: './abonados.css',
  templateUrl: './abonados.html',
})
export class Abonados {
  private readonly servicio = inject(ServicioAbonados);
  private readonly destroyRef = inject(DestroyRef);

  protected nombre = '';
  protected email = '';
  protected matricula = '';
  protected fechaIni = '';
  protected fechaFin = '';
  protected readonly guardando = signal(false);
  protected readonly error = signal('');
  protected readonly creado = signal<Abonado | null>(null);

  protected guardar(formulario: NgForm): void {
    if (this.guardando()) {
      return;
    }
    this.error.set('');
    this.creado.set(null);
    const nombre = this.nombre.trim();
    const email = this.email.trim();
    const matricula = validarMatricula(this.matricula);
    const { fechaIni, fechaFin } = this;
    if (!nombre || !email || formulario.controls['email']?.invalid) {
      this.error.set('Introduce el nombre y un correo electrónico válido.');
      return;
    }
    if (!matricula) {
      this.error.set('Introduce una matrícula española válida.');
      return;
    }
    if (!fechaIni || !fechaFin || fechaIni > fechaFin) {
      this.error.set('Indica las fechas del abono. El fin debe ser posterior o igual al inicio.');
      return;
    }

    this.guardando.set(true);
    this.servicio.crear({ nombre, email, matricula, fechaIni, fechaFin })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (abonado) => {
          this.creado.set(abonado);
          formulario.resetForm({ nombre: '', email: '', matricula: '', fechaIni: '', fechaFin: '' });
          this.guardando.set(false);
        },
        error: (error: unknown) => {
          this.error.set(mensajeApi(error, 'No se pudo dar de alta al abonado.'));
          this.guardando.set(false);
        },
      });
  }
}
