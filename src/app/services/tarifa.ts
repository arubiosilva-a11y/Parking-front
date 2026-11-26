import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Tarifa } from '../models/tarifa';

@Injectable({ providedIn: 'root' })
export class ServicioTarifas {
  private readonly http = inject(HttpClient);

  obtenerVigente(): Observable<Tarifa | null> {
    return this.http.get<Tarifa | null>(environment.apiUrl + '/tarifas/vigente');
  }
}
