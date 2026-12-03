import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Icono } from '../../components/icono/icono';
import { Plaza } from '../../models/plaza';
import { Ticket } from '../../models/ticket';
import { Auth } from '../../services/auth';
import { ServicioInformes } from '../../services/informe';
import { ServicioPlazas } from '../../services/plaza';
import { ServicioTickets } from '../../services/ticket';
import { mensajeApi } from '../../utils/error-api';

@Component({
  selector: 'app-panel',
  imports: [RouterLink, CurrencyPipe, DatePipe, DecimalPipe, Icono],
  templateUrl: './panel.html',
  styleUrl: './panel.scss',
})
export class Panel implements OnInit {
  private readonly servicioPlazas = inject(ServicioPlazas);
  private readonly servicioTickets = inject(ServicioTickets);
  private readonly servicioInformes = inject(ServicioInformes);
  private readonly destruccion = inject(DestroyRef);
  protected readonly sesion = inject(Auth).sesion;
  protected readonly plazas = signal<Plaza[] | null>(null);
  protected readonly movimientos = signal<Ticket[] | null>(null);
  protected readonly ticketsActivos = signal<number | null>(null);
  protected readonly recaudacion = signal<number | null>(null);
  protected readonly errores = signal<Record<string, string>>({});
  protected readonly resumen = computed(() => {
    const plazas = this.plazas();
    if (!plazas) return null;

    let libres = 0;
    let ocupadas = 0;
    let bloqueadas = 0;
    const plantas = new Map<number, { planta: number; total: number; ocupadas: number }>();
    for (const plaza of plazas) {
      const planta = plantas.get(plaza.planta) ?? { planta: plaza.planta, total: 0, ocupadas: 0 };
      planta.total++;
      if (plaza.estado === 'LIBRE') libres++;
      if (plaza.estado === 'BLOQUEADA') bloqueadas++;
      if (plaza.estado === 'OCUPADO') {
        ocupadas++;
        planta.ocupadas++;
      }
      plantas.set(plaza.planta, planta);
    }
    return {
      libres, ocupadas, bloqueadas,
      porcentaje: plazas.length ? (ocupadas / plazas.length) * 100 : null,
      plantas: [...plantas.values()].sort((a, b) => b.planta - a.planta),
    };
  });

  ngOnInit(): void {
    const rol = this.sesion()?.rol;
    if (!rol) return;

    this.servicioTickets.listar({}, 0).pipe(takeUntilDestroyed(this.destruccion)).subscribe({
      next: ({ content }) => this.movimientos.set(content.slice(0, 5)),
      error: (error: unknown) => this.anotarError('movimientos', error, 'No se pudieron consultar las últimas estancias.'),
    });
    if (rol === 'ABONADO') return;

    this.servicioPlazas.obtenerPlazas().pipe(takeUntilDestroyed(this.destruccion)).subscribe({
      next: (plazas) => this.plazas.set(plazas),
      error: (error: unknown) => this.anotarError('plazas', error, 'No se pudo consultar la ocupación.'),
    });
    this.servicioTickets.listar({ estado: 'ACTIVO' }, 0).pipe(takeUntilDestroyed(this.destruccion)).subscribe({
      next: ({ page }) => this.ticketsActivos.set(page.totalElements),
      error: (error: unknown) => this.anotarError('tickets', error, 'No se pudieron consultar los tickets activos.'),
    });
    if (rol === 'ADMIN') {
      const hoy = new Date();
      const fecha = [hoy.getFullYear(), String(hoy.getMonth() + 1).padStart(2, '0'),
        String(hoy.getDate()).padStart(2, '0')].join('-');
      this.servicioInformes.consultarRecaudacion(fecha, fecha).pipe(takeUntilDestroyed(this.destruccion)).subscribe({
        next: (dias) => this.recaudacion.set(dias.reduce((total, dia) => total + dia.total, 0)),
        error: (error: unknown) => this.anotarError('recaudacion', error, 'No se pudo consultar la recaudación de hoy.'),
      });
    }
  }

  private anotarError(clave: string, error: unknown, texto: string): void {
    this.errores.update((errores) => ({ ...errores, [clave]: mensajeApi(error, texto) }));
  }
}
