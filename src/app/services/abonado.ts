import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Abonado, AltaAbonado } from '../models/abonado';

@Injectable({ providedIn: 'root' })
export class ServicioAbonados {
  private readonly http = inject(HttpClient);

  crear(abonado: AltaAbonado): Observable<Abonado> {
    return this.http.post<Abonado>(environment.apiUrl + '/abonados', abonado);
  }
}
