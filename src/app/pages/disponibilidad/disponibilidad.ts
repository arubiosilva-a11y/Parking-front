import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DisponibilidadPlanta } from '../../models/plaza';
import { ServicioPlazas } from '../../services/plaza';
import { mensajeApi } from '../../utils/error-api';

@Component({
  imports: [],
  selector: 'app-disponibilidad',
  styleUrl: './disponibilidad.scss',
  templateUrl: './disponibilidad.html',
})
export class Disponibilidad implements OnInit {
  private readonly servicio = inject(ServicioPlazas);
  private readonly destroyRef = inject(DestroyRef);
  private readonly disponibilidad = signal<DisponibilidadPlanta[]>([]);

  protected readonly planta = signal('');
  protected readonly tipo = signal('');
  protected readonly cargando = signal(false);
  protected readonly error = signal('');
  protected readonly plantas = computed(() =>
    [...new Set(this.disponibilidad().map((fila) => fila.planta))].sort((a, b) => b - a),
  );
  protected readonly tipos = computed(() =>
    [...new Set(this.disponibilidad().map((fila) => fila.tipo))].sort(),
  );
  protected readonly resultados = computed(() =>
    this.disponibilidad()
      .filter((fila) => !this.planta() || fila.planta === Number(this.planta()))
      .filter((fila) => !this.tipo() || fila.tipo === this.tipo())
      .sort((a, b) => b.planta - a.planta || a.tipo.localeCompare(b.tipo, 'es')),
  );
  protected readonly total = computed(() =>
    this.resultados().reduce((suma, fila) => suma + fila.plazasLibres, 0),
  );

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.servicio.obtenerDisponibilidad().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (disponibilidad) => {
        this.disponibilidad.set(disponibilidad);
        this.cargando.set(false);
      },
      error: (error: unknown) => {
        this.error.set(mensajeApi(error, 'No se pudo consultar la disponibilidad.'));
        this.cargando.set(false);
      },
    });
  }
}
