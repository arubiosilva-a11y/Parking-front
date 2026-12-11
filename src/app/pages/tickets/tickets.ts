import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  afterNextRender, Component, computed, DestroyRef, ElementRef, inject, Injector, input, OnInit, signal, viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Calendario } from '../../components/calendario/calendario';
import { Icono } from '../../components/icono/icono';
import { Paginador } from '../../components/paginador/paginador';
import { DetalleEstancia, Estancia } from '../../models/estancia';
import { FiltrosTicket, PaginaTickets } from '../../models/ticket';
import { ServicioTickets } from '../../services/ticket';
import { formatearDuracion } from '../../utils/duracion';
import { mensajeApi } from '../../utils/error-api';
import { validarMatricula } from '../../utils/matricula';

const ETIQUETAS_FILTROS: Record<keyof FiltrosTicket, string> = {
  matricula: 'Matrícula',
  estado: 'Estado',
  desde: 'Desde',
  hasta: 'Hasta',
};

@Component({
  imports: [CurrencyPipe, DatePipe, FormsModule, Calendario, Paginador, Icono],
  selector: 'app-tickets',
  styleUrl: './tickets.scss',
  templateUrl: './tickets.html',
})
export class Tickets implements OnInit {
  private readonly servicio = inject(ServicioTickets);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly tituloDetalle = viewChild<ElementRef<HTMLHeadingElement>>('tituloDetalle');
  private readonly filtrosAplicados = signal<FiltrosTicket>({});
  private consultaDetalle?: Subscription;
  private botonDetalle?: HTMLButtonElement;

  readonly soloPropios = input(false);
  protected matricula = '';
  protected estado = '';
  protected desde = '';
  protected hasta = '';
  protected paginaSolicitada = 0;
  protected readonly pagina = signal<PaginaTickets<Estancia> | null>(null);
  protected readonly detalle = signal<DetalleEstancia | null>(null);
  protected readonly idSeleccionado = signal<number | null>(null);
  protected readonly cargando = signal(false);
  protected readonly cargandoDetalle = signal(false);
  protected readonly errorFiltros = signal('');
  protected readonly errorCarga = signal('');
  protected readonly errorDetalle = signal('');
  protected readonly formatearDuracion = formatearDuracion;
  protected readonly filtrosActivos = computed(() => {
    const campos = Object.keys(ETIQUETAS_FILTROS) as (keyof FiltrosTicket)[];
    return campos.flatMap((campo) => {
      const valor = this.filtrosAplicados()[campo];
      return valor ? [{ campo, etiqueta: ETIQUETAS_FILTROS[campo], valor }] : [];
    });
  });

  ngOnInit(): void {
    this.cargarPagina(0);
  }

  protected aplicarFiltros(): void {
    if (this.cargando()) {
      return;
    }
    this.errorFiltros.set('');
    const matricula = !this.soloPropios() && this.matricula.trim() ? validarMatricula(this.matricula) : undefined;
    if (matricula === null) {
      this.errorFiltros.set('Introduce una matrícula española válida.');
      return;
    }
    if (this.desde && this.hasta && this.desde > this.hasta) {
      this.errorFiltros.set('La fecha inicial debe ser anterior o igual a la fecha final.');
      return;
    }
    this.filtrosAplicados.set({ matricula, estado: this.estado, desde: this.desde, hasta: this.hasta });
    this.cargarPagina(0);
  }

  protected quitarFiltro(campo: keyof FiltrosTicket): void {
    if (this.cargando()) {
      return;
    }
    this[campo] = '';
    this.errorFiltros.set('');
    this.filtrosAplicados.update((filtros) =>
      Object.fromEntries(Object.entries(filtros).filter(([clave]) => clave !== campo)),
    );
    this.cargarPagina(0);
  }

  protected cargarPagina(numero: number): void {
    if (this.cargando()) {
      return;
    }
    this.cerrarDetalle();
    this.paginaSolicitada = numero;
    this.cargando.set(true);
    this.errorCarga.set('');
    this.servicio.listarEstancias(this.filtrosAplicados(), numero).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (pagina) => {
        this.pagina.set(pagina);
        this.cargando.set(false);
      },
      error: (error: unknown) => {
        this.errorCarga.set(mensajeApi(error, 'No se pudieron cargar los tickets.'));
        this.cargando.set(false);
      },
    });
  }

  protected abrirDetalle(id: number, boton = this.botonDetalle): void {
    this.cerrarDetalle();
    this.botonDetalle = boton;
    this.idSeleccionado.set(id);
    this.cargandoDetalle.set(true);
    afterNextRender(() => {
      if (this.idSeleccionado() === id) {
        this.tituloDetalle()?.nativeElement.focus();
      }
    }, { injector: this.injector });
    this.consultaDetalle = this.servicio.consultarEstancia(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (detalle) => {
          this.detalle.set(detalle);
          this.cargandoDetalle.set(false);
        },
        error: (error: unknown) => {
          this.errorDetalle.set(mensajeApi(error, 'No se pudo cargar el detalle del ticket.'));
          this.cargandoDetalle.set(false);
        },
      });
  }

  protected cerrarDetalleYRestaurarFoco(): void {
    const boton = this.botonDetalle;
    this.cerrarDetalle();
    boton?.focus();
  }

  private cerrarDetalle(): void {
    this.botonDetalle = undefined;
    this.consultaDetalle?.unsubscribe();
    this.consultaDetalle = undefined;
    this.idSeleccionado.set(null);
    this.detalle.set(null);
    this.cargandoDetalle.set(false);
    this.errorDetalle.set('');
  }
}
