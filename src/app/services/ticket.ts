import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ImporteActual, Ticket } from '../models/ticket';

@Injectable({ providedIn: 'root' })
export class ServicioTickets {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl + '/tickets';

  registrarEntrada(matricula: string, tipo: string): Observable<Ticket> {
    return this.http.post<Ticket>(this.url + '/entrada', { matricula, tipo });
  }

  consultarImporte(matricula: string): Observable<ImporteActual> {
    return this.http.get<ImporteActual>(this.url + '/importe', { params: { matricula } });
  }

  pagar(matricula: string, codigoCine: string): Observable<Ticket> {
    return this.http.post<Ticket>(this.url + '/pago', { matricula, codigoCine: codigoCine || null });
  }
}
