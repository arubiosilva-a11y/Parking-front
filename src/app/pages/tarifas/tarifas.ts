import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { FechaHora } from '../../components/fecha-hora/fecha-hora';
import { CatalogoTarifas, Tarifa } from '../../models/tarifa';
import { ServicioTarifas } from '../../services/tarifa';
import { mensajeApi } from '../../utils/error-api';

@Component({
  imports: [CurrencyPipe, DatePipe, FechaHora, FormsModule],
  selector: 'app-tarifas',
  styleUrl: './tarifas.scss',
  templateUrl: './tarifas.html',
})
export class Tarifas implements OnInit {
  private readonly servicio = inject(ServicioTarifas);
  private readonly destroyRef = inject(DestroyRef);

  protected precioMin: number | null = null;
  protected minCortesia: number | null = 0;
  protected horasMaximas: number | null = null;
  protected fechaAplicacion = '';
  protected readonly guardando = signal(false);
  protected readonly error = signal('');
  protected readonly creada = signal<Tarifa | null>(null);

  protected readonly catalogo = signal<CatalogoTarifas | null>(null);
  protected readonly idSeleccionado = signal<number | null>(null);
  protected readonly vigente = computed(() => {
    const catalogo = this.catalogo();
    return catalogo?.tarifas.find((tarifa) => tarifa.idTarifa === catalogo.idTarifaVigente);
  });
  protected readonly seleccionada = computed(() =>
    this.catalogo()?.tarifas.find((tarifa) => tarifa.idTarifa === this.idSeleccionado()),
  );
  protected readonly cargandoCatalogo = signal(false);
  protected readonly activando = signal(false);
  protected readonly errorCatalogo = signal('');
  protected readonly errorActivacion = signal('');
  protected readonly confirmacion = signal('');

  ngOnInit(): void {
    this.cargarCatalogo();
  }

  protected cargarCatalogo(): void {
    if (this.cargandoCatalogo()) {
      return;
    }
    this.cargandoCatalogo.set(true);
    this.errorCatalogo.set('');
    this.servicio.consultarCatalogo().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (catalogo) => {
        this.catalogo.set(catalogo);
        this.idSeleccionado.set(catalogo.idTarifaVigente);
        this.cargandoCatalogo.set(false);
      },
      error: (error: unknown) => {
        this.errorCatalogo.set(mensajeApi(error, 'No se pudieron consultar las tarifas.'));
        this.cargandoCatalogo.set(false);
      },
    });
  }

  protected activar(): void {
    const tarifa = this.seleccionada();
    if (!tarifa || tarifa.idTarifa === this.vigente()?.idTarifa || this.guardando() ||
        this.activando() || this.cargandoCatalogo() || this.errorCatalogo()) {
      return;
    }
    this.activando.set(true);
    this.errorActivacion.set('');
    this.confirmacion.set('');
    this.servicio.activar(tarifa.idTarifa).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.confirmacion.set(`Tarifa nº ${tarifa.idTarifa} activada.`);
        this.activando.set(false);
        this.cargarCatalogo();
      },
      error: (error: unknown) => {
        this.errorActivacion.set(mensajeApi(error, 'No se pudo activar la tarifa.'));
        this.activando.set(false);
      },
    });
  }

  protected guardar(formulario: NgForm): void {
    if (this.guardando() || this.activando() || this.cargandoCatalogo()) {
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
          this.cargarCatalogo();
        },
        error: (error: unknown) => {
          this.error.set(mensajeApi(error, 'No se pudo guardar la tarifa.'));
          this.guardando.set(false);
        },
      });
  }
}
