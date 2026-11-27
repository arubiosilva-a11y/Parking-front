import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstadoPlaza, Plaza } from '../../models/plaza';
import { ServicioPlazas } from '../../services/plaza';
import { mensajeApi } from '../../utils/error-api';

const ESTADOS: Record<EstadoPlaza, string> = {
  LIBRE: 'Libre',
  OCUPADO: 'Ocupada',
  BLOQUEADA: 'Bloqueada',
};

@Component({
  imports: [],
  selector: 'app-plazas',
  styleUrl: './plazas.css',
  templateUrl: './plazas.html',
})
export class Plazas implements OnInit {
  private readonly servicio = inject(ServicioPlazas);
  private readonly destroyRef = inject(DestroyRef);
  private readonly plazas = signal<Plaza[]>([]);

  protected readonly estados = ESTADOS;
  protected readonly opcionesEstado = Object.entries(ESTADOS);
  protected readonly planta = signal('');
  protected readonly tipo = signal('');
  protected readonly estado = signal('');
  protected readonly cargando = signal(false);
  protected readonly guardando = signal<number | null>(null);
  protected readonly errorCarga = signal('');
  protected readonly errorEstado = signal('');
  protected readonly confirmacion = signal('');
  protected readonly plantas = computed(() =>
    [...new Set(this.plazas().map((plaza) => plaza.planta))].sort((a, b) => b - a),
  );
  protected readonly tipos = computed(() =>
    [...new Set(this.plazas().map((plaza) => plaza.tipo))].sort(),
  );
  protected readonly mapa = computed(() => {
    const grupos = new Map<number, Plaza[]>();
    const plazas = this.plazas()
      .filter((plaza) => !this.planta() || plaza.planta === Number(this.planta()))
      .filter((plaza) => !this.tipo() || plaza.tipo === this.tipo())
      .filter((plaza) => !this.estado() || plaza.estado === this.estado())
      .sort((a, b) => b.planta - a.planta || a.numero - b.numero);

    for (const plaza of plazas) {
      const grupo = grupos.get(plaza.planta);
      if (grupo) {
        grupo.push(plaza);
      } else {
        grupos.set(plaza.planta, [plaza]);
      }
    }
    return [...grupos];
  });

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    if (this.cargando() || this.guardando() !== null) {
      return;
    }
    this.cargando.set(true);
    this.errorCarga.set('');
    this.errorEstado.set('');
    this.confirmacion.set('');
    this.servicio.obtenerPlazas().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (plazas) => {
        this.plazas.set(plazas);
        if (this.planta() && !this.plantas().includes(Number(this.planta()))) {
          this.planta.set('');
        }
        if (this.tipo() && !this.tipos().includes(this.tipo())) {
          this.tipo.set('');
        }
        this.cargando.set(false);
      },
      error: (error: unknown) => {
        this.errorCarga.set(mensajeApi(error, 'No se pudieron cargar las plazas.'));
        this.cargando.set(false);
      },
    });
  }

  protected cambiarEstado(plaza: Plaza): void {
    if (this.cargando() || this.guardando() !== null || plaza.estado === 'OCUPADO') {
      return;
    }
    this.guardando.set(plaza.idPlaza);
    this.errorEstado.set('');
    this.confirmacion.set('');
    const estado = plaza.estado === 'LIBRE' ? 'BLOQUEADA' : 'LIBRE';
    this.servicio.cambiarEstado(plaza.idPlaza, estado).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (actualizada) => {
        this.plazas.update((plazas) => plazas.map((item) =>
          item.idPlaza === actualizada.idPlaza ? actualizada : item,
        ));
        this.confirmacion.set(`Plaza ${actualizada.numero}, planta ${actualizada.planta}: ${ESTADOS[actualizada.estado].toLowerCase()}.`);
        this.guardando.set(null);
      },
      error: (error: unknown) => {
        this.errorEstado.set(mensajeApi(error, 'No se pudo cambiar el estado de la plaza.'));
        this.guardando.set(null);
      },
    });
  }
}
