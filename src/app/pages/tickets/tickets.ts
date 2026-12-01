import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  afterNextRender, Component, DestroyRef, ElementRef, inject, Injector, input, OnInit, signal, viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { DetalleEstancia, Estancia } from '../../models/estancia';
import { FiltrosTicket, PaginaTickets } from '../../models/ticket';
import { ServicioTickets } from '../../services/ticket';
import { mensajeApi } from '../../utils/error-api';
import { validarMatricula } from '../../utils/matricula';

@Component({
  imports: [CurrencyPipe, DatePipe, FormsModule],
  selector: 'app-tickets',
  styleUrl: './tickets.css',
  templateUrl: './tickets.html',
})
export class Tickets implements OnInit {
  private readonly servicio = inject(ServicioTickets);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly tituloDetalle = viewChild<ElementRef<HTMLHeadingElement>>('tituloDetalle');
  private filtrosAplicados: FiltrosTicket = {};
  private consultaDetalle?: Subscription;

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
    this.filtrosAplicados = { matricula, estado: this.estado, desde: this.desde, hasta: this.hasta };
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
    this.servicio.listarEstancias(this.filtrosAplicados, numero).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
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

  protected abrirDetalle(id: number): void {
    this.cerrarDetalle();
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

  protected cerrarDetalle(): void {
    this.consultaDetalle?.unsubscribe();
    this.consultaDetalle = undefined;
    this.idSeleccionado.set(null);
    this.detalle.set(null);
    this.cargandoDetalle.set(false);
    this.errorDetalle.set('');
  }
}
