import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Abonado, ActivacionAbonado, AltaAbonado } from '../models/abonado';

@Injectable({ providedIn: 'root' })
export class ServicioAbonados {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl + '/abonados';

  crear(abonado: AltaAbonado): Observable<Abonado> {
    return this.http.post<Abonado>(this.url, abonado);
  }

  emitirActivacion(idAbonado: number): Observable<ActivacionAbonado> {
    return this.http.post<ActivacionAbonado>(this.url + '/' + idAbonado + '/activacion', null);
  }
}
