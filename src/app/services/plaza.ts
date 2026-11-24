import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Plaza } from '../models/plaza';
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

  obtenerDisponibilidad(planta: number, tipo: string): Observable<Plaza[]> {

    var parametros = new HttpParams()
      .set('planta', planta)
      .set('tipo', tipo);

    return this.http.get<Plaza[]>(
      this.url + '/disponibilidad',
      { params: parametros }
    );

  }

  crearPlaza(plaza: Partial<Plaza>): Observable<Plaza> {

    return this.http.post<Plaza>(this.url, plaza);

  }

  cambiarEstado(id: number, estado: string): Observable<Plaza> {

    return this.http.patch<Plaza>(
      this.url + '/' + id + '/estado',
      { estado: estado }
    );

  }

}
