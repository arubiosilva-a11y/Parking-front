import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { DisponibilidadPlanta, EstadoPlaza, Plaza } from '../models/plaza';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ServicioPlazas {

  private http = inject(HttpClient);

  private url = environment.apiUrl + '/plazas';

  obtenerPlazas(): Observable<Plaza[]> {

    return this.http.get<Plaza[]>(this.url);

  }

  obtenerDisponibilidad(): Observable<DisponibilidadPlanta[]> {
    return this.http.get<DisponibilidadPlanta[]>(this.url + '/disponibilidad');
  }

  crearPlaza(plaza: Partial<Plaza>): Observable<Plaza> {

    return this.http.post<Plaza>(this.url, plaza);

  }

  cambiarEstado(id: number, estado: EstadoPlaza): Observable<Plaza> {

    return this.http.patch<Plaza>(
      this.url + '/' + id + '/estado',
      { estado: estado }
    );

  }

}
