import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Tarifa } from '../../models/tarifa';
import { ServicioTarifas } from '../../services/tarifa';
import { mensajeApi } from '../../utils/error-api';

@Component({
  imports: [CurrencyPipe, DatePipe],
  selector: 'app-tarifa-vigente',
  styleUrl: './tarifa-vigente.scss',
  templateUrl: './tarifa-vigente.html',
})
export class TarifaVigente implements OnInit {
  private readonly servicio = inject(ServicioTarifas);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly tarifa = signal<Tarifa | null>(null);
  protected readonly cargando = signal(false);
  protected readonly error = signal('');

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.servicio.obtenerVigente().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (tarifa) => {
        this.tarifa.set(tarifa);
        this.cargando.set(false);
      },
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 404) {
          this.tarifa.set(null);
        } else {
          this.error.set(mensajeApi(error, 'No se pudo consultar la tarifa vigente.'));
        }
        this.cargando.set(false);
      },
    });
  }
}
