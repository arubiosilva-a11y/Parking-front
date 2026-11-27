import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { OcupacionPlanta, RecaudacionDia } from '../models/informe';

@Injectable({ providedIn: 'root' })
export class ServicioInformes {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl + '/informes';

  consultarRecaudacion(desde: string, hasta: string): Observable<RecaudacionDia[]> {
    return this.http.get<RecaudacionDia[]>(this.url + '/recaudacion', { params: { desde, hasta } });
  }

  consultarOcupacion(): Observable<OcupacionPlanta[]> {
    return this.http.get<OcupacionPlanta[]>(this.url + '/ocupacion');
  }
}
