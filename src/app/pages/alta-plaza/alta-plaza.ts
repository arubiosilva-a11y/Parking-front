import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Plaza } from '../../models/plaza';
import { ServicioPlazas } from '../../services/plaza';
import { mensajeApi } from '../../utils/error-api';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-alta-plaza',
  templateUrl: './alta-plaza.html',
})
export class AltaPlaza implements OnInit {
  private readonly servicio = inject(ServicioPlazas);
  private readonly destroyRef = inject(DestroyRef);

  private readonly plazas = signal<Plaza[]>([]);

  protected readonly plantas = [-1, -2, -3];
  protected readonly planta = signal<number | null>(null);
  protected readonly numero = computed(() => {
    const planta = this.planta();
    if (planta === null || this.cargando() || this.errorCarga()) {
      return null;
    }
    const ultimo = this.plazas().reduce((maximo, plaza) =>
      plaza.planta === planta ? Math.max(maximo, plaza.numero) : maximo, 0);
    return ultimo + 1;
  });
  protected tipo = '';
  protected readonly tipos = [
    { valor: 'NORMAL', etiqueta: 'Normal' },
    { valor: 'ELECTRICA', etiqueta: 'Eléctrica' },
    { valor: 'PMR', etiqueta: 'Movilidad reducida' },
  ];
  protected readonly guardando = signal(false);
  protected readonly cargando = signal(false);
  protected readonly errorCarga = signal('');
  protected readonly error = signal('');
  protected readonly creada = signal<Plaza | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    if (this.cargando()) {
      return;
    }
    this.errorCarga.set('');
    this.cargando.set(true);
    this.servicio.obtenerPlazas().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (plazas) => {
        this.plazas.set(plazas);
        this.cargando.set(false);
      },
      error: (error: unknown) => {
        this.errorCarga.set(mensajeApi(error, 'No se pudieron consultar las plazas.'));
        this.cargando.set(false);
      },
    });
  }

  protected guardar(): void {
    if (this.guardando()) {
      return;
    }
    this.error.set('');
    this.creada.set(null);
    const planta = this.planta();
    const numero = this.numero();
    const tipo = this.tipo;
    if (numero === null || planta === null || !this.plantas.includes(planta) ||
        !this.tipos.some((opcion) => opcion.valor === tipo)) {
      this.error.set('Selecciona una planta y un tipo de plaza.');
      return;
    }

    this.guardando.set(true);
    this.servicio.crearPlaza({ numero, planta, tipo, estado: 'LIBRE' })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (plaza) => {
          this.plazas.update((plazas) => [...plazas, plaza]);
          this.creada.set(plaza);
          this.guardando.set(false);
        },
        error: (error: unknown) => {
          this.error.set(mensajeApi(error, 'No se pudo dar de alta la plaza.'));
          this.guardando.set(false);
          if (error instanceof HttpErrorResponse && error.status === 409) {
            this.cargar();
          }
        },
      });
  }
}
