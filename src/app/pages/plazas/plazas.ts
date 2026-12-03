import { NgTemplateOutlet } from '@angular/common';
import { Icono } from '../../components/icono/icono';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Paginador } from '../../components/paginador/paginador';
import { EstadoPlaza, Plaza } from '../../models/plaza';
import { ServicioPlazas } from '../../services/plaza';
import { mensajeApi } from '../../utils/error-api';

const ESTADOS: Record<EstadoPlaza, string> = {
  LIBRE: 'Libre',
  OCUPADO: 'Ocupada',
  BLOQUEADA: 'Bloqueada',
};
const PLAZAS_POR_PAGINA = 24;

@Component({
  imports: [Paginador, NgTemplateOutlet, Icono],
  selector: 'app-plazas',
  styleUrl: './plazas.scss',
  templateUrl: './plazas.html',
})
export class Plazas implements OnInit {
  private readonly servicio = inject(ServicioPlazas);
  private readonly destroyRef = inject(DestroyRef);
  private readonly plazas = signal<Plaza[]>([]);

  protected readonly vista = signal<'cuadricula' | 'tabla'>('cuadricula');
  protected readonly estados = ESTADOS;
  protected readonly opcionesEstado = Object.entries(ESTADOS);
  protected readonly planta = signal('');
  protected readonly tipo = signal('');
  protected readonly estado = signal('');
  protected readonly paginaSolicitada = signal(0);
  protected readonly cargando = signal(false);
  protected readonly cargadas = signal(false);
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
  private readonly plazasFiltradas = computed(() =>
    this.plazas()
      .filter((plaza) => !this.planta() || plaza.planta === Number(this.planta()))
      .filter((plaza) => !this.tipo() || plaza.tipo === this.tipo())
      .filter((plaza) => !this.estado() || plaza.estado === this.estado())
      .sort((a, b) => b.planta - a.planta || a.numero - b.numero),
  );
  protected readonly totalPaginas = computed(() =>
    Math.ceil(this.plazasFiltradas().length / PLAZAS_POR_PAGINA),
  );
  protected readonly paginaActual = computed(() =>
    Math.min(this.paginaSolicitada(), Math.max(0, this.totalPaginas() - 1)),
  );
  protected readonly mapa = computed(() => {
    const grupos = new Map<number, Plaza[]>();
    const inicio = this.paginaActual() * PLAZAS_POR_PAGINA;
    const plazas = this.plazasFiltradas().slice(inicio, inicio + PLAZAS_POR_PAGINA);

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

  protected iconoTipo(tipo: string): 'moto' | 'accesible' | 'coche' | 'plazas' {
    switch (tipo.trim().toUpperCase()) {
      case 'MOTO': return 'moto';
      case 'PMR':
      case 'MINUSVALIDO':
      case 'ACCESIBLE': return 'accesible';
      case 'NORMAL': return 'coche';
      default: return 'plazas';
    }
  }

  protected cambiarFiltro(filtro: 'planta' | 'tipo' | 'estado', valor: string): void {
    this[filtro].set(valor);
    this.paginaSolicitada.set(0);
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
        this.cargadas.set(true);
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
