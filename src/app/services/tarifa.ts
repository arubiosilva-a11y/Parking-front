import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AltaTarifa, Tarifa } from '../models/tarifa';

@Injectable({ providedIn: 'root' })
export class ServicioTarifas {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl + '/tarifas';

  obtenerVigente(): Observable<Tarifa | null> {
    return this.http.get<Tarifa | null>(this.url + '/vigente');
  }

  crear(tarifa: AltaTarifa): Observable<Tarifa> {
    return this.http.post<Tarifa>(this.url, tarifa);
  }
}
