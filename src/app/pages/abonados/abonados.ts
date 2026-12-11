import { DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { FechaHora } from '../../components/fecha-hora/fecha-hora';
import { Abonado, ActivacionAbonado } from '../../models/abonado';
import { ServicioAbonados } from '../../services/abonado';
import { mensajeApi } from '../../utils/error-api';
import { validarMatricula } from '../../utils/matricula';

@Component({
  imports: [DatePipe, FechaHora, FormsModule],
  selector: 'app-abonados',
  styleUrl: './abonados.scss',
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
  protected idActivacion: number | null = null;
  protected readonly guardando = signal(false);
  protected readonly error = signal('');
  protected readonly creado = signal<Abonado | null>(null);
  protected readonly emitiendo = signal(false);
  protected readonly errorActivacion = signal('');
  protected readonly activacion = signal<(ActivacionAbonado & { idAbonado: number }) | null>(null);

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
          if (!this.emitiendo()) {
            this.idActivacion = abonado.idAbonado;
            this.activacion.set(null);
            this.errorActivacion.set('');
          }
          formulario.resetForm({ nombre: '', email: '', matricula: '', fechaIni: '', fechaFin: '' });
          this.guardando.set(false);
        },
        error: (error: unknown) => {
          this.error.set(mensajeApi(error, 'No se pudo dar de alta al abonado.'));
          this.guardando.set(false);
        },
      });
  }

  protected emitirActivacion(): void {
    if (this.emitiendo()) {
      return;
    }

    this.activacion.set(null);
    this.errorActivacion.set('');
    const idAbonado = this.idActivacion;
    if (idAbonado === null || !Number.isInteger(idAbonado) || idAbonado <= 0) {
      this.errorActivacion.set('Introduce un número de abonado válido.');
      return;
    }

    this.emitiendo.set(true);
    this.servicio.emitirActivacion(idAbonado)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (activacion) => {
          this.activacion.set({ ...activacion, idAbonado });
          this.emitiendo.set(false);
        },
        error: (error: unknown) => {
          this.errorActivacion.set(mensajeApi(error, 'No se pudo generar el código de activación.'));
          this.emitiendo.set(false);
        },
      });
  }
}
