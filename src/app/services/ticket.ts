import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { DetalleEstancia, Estancia } from '../models/estancia';
import {
  DescuentoTicket, DetalleTicket, FiltrosTicket, ImporteActual, PaginaTickets, Ticket,
} from '../models/ticket';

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

  listar(filtros: FiltrosTicket, pagina: number): Observable<PaginaTickets> {
    let params = new HttpParams().set('page', pagina).set('size', 20);
    for (const [campo, valor] of Object.entries(filtros)) {
      if (valor) {
        params = params.set(campo, valor);
      }
    }
    return this.http.get<PaginaTickets>(this.url, { params });
  }

  consultarDetalle(id: number): Observable<DetalleTicket> {
    return this.http.get<DetalleTicket>(this.url + '/' + id);
  }

  listarEstancias(filtros: FiltrosTicket, pagina: number): Observable<PaginaTickets<Estancia>> {
    return this.listar(filtros, pagina).pipe(
      map(({ content, page }) => ({ content: content.map(Estancia.desdeTicket), page })),
    );
  }

  consultarEstancia(id: number): Observable<DetalleEstancia> {
    return this.consultarDetalle(id).pipe(
      map(({ descuentos, ...ticket }) => ({ estancia: Estancia.desdeTicket(ticket), descuentos })),
    );
  }

  aplicarDescuento(idTicket: number, idPromocion: number): Observable<DescuentoTicket> {
    return this.http.post<DescuentoTicket>(this.url + '/' + idTicket + '/descuentos', { idPromocion });
  }
}
