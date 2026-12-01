import { DescuentoTicket, Ticket } from './ticket';

export interface DatosCierre {
  readonly horaSalida: string | null;
  readonly minutos: number | null;
  readonly importe: number | null;
}

export interface DetalleEstancia {
  readonly estancia: Estancia;
  readonly descuentos: DescuentoTicket[];
}

export abstract class Estancia {
  constructor(protected readonly ticket: Readonly<Ticket>) {}

  static desdeTicket(ticket: Ticket): Estancia {
    return ticket.estado?.trim().toUpperCase() === 'ACTIVO'
      ? new EstanciaEnCurso(ticket)
      : new EstanciaHistorica(ticket);
  }

  get idTicket(): number {
    return this.ticket.idTicket;
  }

  get matricula(): string {
    return this.ticket.matricula;
  }

  get horaEntrada(): string {
    return this.ticket.horaEntrada;
  }

  get estado(): string {
    return this.ticket.estado;
  }

  get idPlaza(): number {
    return this.ticket.idPlaza;
  }

  abstract datosCierre(): DatosCierre | null;
}

class EstanciaEnCurso extends Estancia {
  override datosCierre(): null {
    // El cero del ticket activo es provisional. El cajero consulta el importe en curso a la API.
    return null;
  }
}

class EstanciaHistorica extends Estancia {
  override datosCierre(): DatosCierre {
    const { horaSalida, minutos, importe } = this.ticket;
    return { horaSalida, minutos, importe };
  }
}
