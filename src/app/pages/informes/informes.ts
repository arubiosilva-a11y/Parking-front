import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Calendario } from '../../components/calendario/calendario';
import { OcupacionPlanta, RecaudacionDia } from '../../models/informe';
import { ServicioInformes } from '../../services/informe';
import { formatearDuracion } from '../../utils/duracion';
import { mensajeApi } from '../../utils/error-api';

@Component({
  imports: [CurrencyPipe, DatePipe, DecimalPipe, FormsModule, Calendario],
  selector: 'app-informes',
  styleUrl: './informes.scss',
  templateUrl: './informes.html',
})
export class Informes implements OnInit {
  private readonly servicio = inject(ServicioInformes);
  private readonly destroyRef = inject(DestroyRef);

  protected desde = '';
  protected hasta = '';
  protected readonly formatearDuracion = formatearDuracion;
  protected readonly recaudacion = signal<RecaudacionDia[] | null>(null);
  protected readonly periodoConsultado = signal<{ desde: string; hasta: string } | null>(null);
  protected readonly totalRecaudado = computed(() =>
    this.recaudacion()?.reduce((total, dia) => total + dia.total, 0) ?? 0,
  );
  protected readonly maximoRecaudado = computed(() =>
    this.recaudacion()?.reduce((maximo, dia) => Math.max(maximo, dia.total), 0) || 1,
  );
  protected readonly ocupacion = signal<OcupacionPlanta[]>([]);
  protected readonly cargandoRecaudacion = signal(false);
  protected readonly cargandoOcupacion = signal(false);
  protected readonly errorRecaudacion = signal('');
  protected readonly errorOcupacion = signal('');

  ngOnInit(): void {
    this.cargarOcupacion();
  }

  protected cargarRecaudacion(): void {
    if (this.cargandoRecaudacion()) {
      return;
    }
    this.errorRecaudacion.set('');
    const { desde, hasta } = this;
    if (!desde || !hasta || desde > hasta) {
      this.errorRecaudacion.set('Indica un intervalo válido. La fecha inicial debe ser anterior o igual a la final.');
      return;
    }

    this.cargandoRecaudacion.set(true);
    this.servicio.consultarRecaudacion(desde, hasta)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (recaudacion) => {
          this.recaudacion.set(recaudacion);
          this.periodoConsultado.set({ desde, hasta });
          this.cargandoRecaudacion.set(false);
        },
        error: (error: unknown) => {
          this.errorRecaudacion.set(mensajeApi(error, 'No se pudo consultar la recaudación.'));
          this.cargandoRecaudacion.set(false);
        },
      });
  }

  protected cargarOcupacion(): void {
    if (this.cargandoOcupacion()) {
      return;
    }
    this.errorOcupacion.set('');
    this.cargandoOcupacion.set(true);
    this.servicio.consultarOcupacion()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (ocupacion) => {
          this.ocupacion.set(ocupacion);
          this.cargandoOcupacion.set(false);
        },
        error: (error: unknown) => {
          this.errorOcupacion.set(mensajeApi(error, 'No se pudo consultar la ocupación.'));
          this.cargandoOcupacion.set(false);
        },
      });
  }
}
