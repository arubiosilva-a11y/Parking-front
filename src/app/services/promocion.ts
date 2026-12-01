import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Promocion } from '../models/promocion';

@Injectable({ providedIn: 'root' })
export class ServicioPromociones {
  private readonly http = inject(HttpClient);

  listar(): Observable<Promocion[]> {
    return this.http.get<Promocion[]>(environment.apiUrl + '/promociones');
  }
}
