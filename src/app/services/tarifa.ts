import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AltaTarifa, CatalogoTarifas, Tarifa } from '../models/tarifa';

@Injectable({ providedIn: 'root' })
export class ServicioTarifas {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl + '/tarifas';

  obtenerVigente(): Observable<Tarifa | null> {
    return this.http.get<Tarifa | null>(this.url + '/vigente');
  }

  consultarCatalogo(): Observable<CatalogoTarifas> {
    return this.http.get<CatalogoTarifas>(this.url);
  }

  activar(idTarifa: number): Observable<void> {
    return this.http.post<void>(`${this.url}/${idTarifa}/activacion`, null);
  }

  crear(tarifa: AltaTarifa): Observable<Tarifa> {
    return this.http.post<Tarifa>(this.url, tarifa);
  }
}
