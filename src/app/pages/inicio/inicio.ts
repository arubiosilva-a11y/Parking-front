import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Tarifa } from '../../models/tarifa';
import { ServicioPlazas } from '../../services/plaza';
import { ServicioTarifas } from '../../services/tarifa';
import { mensajeApi } from '../../utils/error-api';

@Component({
  imports: [CurrencyPipe, RouterLink],
  selector: 'app-inicio',
  styleUrl: './inicio.scss',
  templateUrl: './inicio.html',
})
export class Inicio implements OnInit {
  private readonly plazas = inject(ServicioPlazas);
  private readonly tarifas = inject(ServicioTarifas);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly totalPlazasLibres = signal<number | undefined>(undefined);
  protected readonly tarifa = signal<Tarifa | null | undefined>(undefined);
  protected readonly errorDisponibilidad = signal('');
  protected readonly errorTarifa = signal('');

  ngOnInit(): void {
    this.plazas.obtenerDisponibilidad().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (filas) => {
        this.totalPlazasLibres.set(filas.reduce((total, fila) => total + fila.plazasLibres, 0));
      },
      error: (error: unknown) => {
        this.errorDisponibilidad.set(mensajeApi(error, 'No se pudo consultar la disponibilidad.'));
      },
    });

    this.tarifas.obtenerVigente().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (tarifa) => this.tarifa.set(tarifa),
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 404) {
          this.tarifa.set(null);
        } else {
          this.errorTarifa.set(mensajeApi(error, 'No se pudo consultar la tarifa vigente.'));
        }
      },
    });
  }
}
