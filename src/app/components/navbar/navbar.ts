import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Auth } from '../../services/auth';
import { Icono } from '../icono/icono';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, Icono, NgTemplateOutlet],
  host: { '[class.tema-contraste]': 'altoContraste()' },
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss'
})
export class Navbar {
  private readonly documento = inject(DOCUMENT);
  private readonly claveContraste = 'parkcontrol.altoContraste';
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  protected readonly sesion = this.auth.sesion;
  protected readonly altoContraste = signal(this.leerContraste());
  protected readonly contraida = signal(false);
  protected readonly menuAbierto = signal(false);
  protected readonly seccion = signal('Inicio');
  protected readonly inicial = computed(() => this.sesion()?.nombre.trim().charAt(0).toUpperCase());
  protected readonly publicos = [
    { ruta: '/', texto: 'Inicio', icono: 'inicio' },
    { ruta: '/disponibilidad', texto: 'Disponibilidad', icono: 'plazas' },
    { ruta: '/tarifa-vigente', texto: 'Tarifa vigente', icono: 'tarifas' },
  ] as const;
  protected readonly operaciones = [
    { ruta: '/panel', texto: 'Resumen', icono: 'resumen' },
    { ruta: '/entrada', texto: 'Entrada', icono: 'entrada' },
    { ruta: '/cobro', texto: 'Cajero', icono: 'cajero' },
    { ruta: '/plazas', texto: 'Mapa de plazas', icono: 'plazas' },
    { ruta: '/tickets', texto: 'Tickets', icono: 'tickets' },
  ] as const;
  protected readonly administracion = [
    { ruta: '/plazas/nueva', texto: 'Nueva plaza', icono: 'alta' },
    { ruta: '/tarifas', texto: 'Tarifas', icono: 'tarifas' },
    { ruta: '/abonados', texto: 'Abonados', icono: 'abonados' },
    { ruta: '/informes', texto: 'Informes', icono: 'informes' },
  ] as const;

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((evento) => {
      if (evento instanceof NavigationEnd) {
        this.seccion.set(this.router.routerState.snapshot.root.firstChild?.title?.split(' · ')[0] ?? 'Inicio');
        this.menuAbierto.set(false);
      }
    });
  }

  protected readonly invertir = (valor: boolean): boolean => !valor;

  protected cerrarMenu(control: HTMLButtonElement): void {
    if (this.menuAbierto() && control.getClientRects().length) {
      this.menuAbierto.set(false);
      control.focus();
    }
  }

  protected alternarContraste(): void {
    this.altoContraste.update(this.invertir);
    try {
      this.documento.defaultView?.localStorage.setItem(this.claveContraste, String(this.altoContraste()));
    } catch {
      // La preferencia sigue activa durante esta visita.
    }
  }

  private leerContraste(): boolean {
    try {
      const ventana = this.documento.defaultView;
      const preferencia = ventana?.localStorage.getItem(this.claveContraste);
      return preferencia == null ? ventana?.matchMedia?.('(prefers-contrast: more)').matches ?? false
        : preferencia === 'true';
    } catch {
      return false;
    }
  }

  protected salir(): void {
    this.menuAbierto.set(false);
    this.auth.cerrarSesion();
  }
}
