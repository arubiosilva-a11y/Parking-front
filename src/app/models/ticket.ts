export interface Ticket {

  idTicket: number;
  matricula: string;
  horaEntrada: string;
  horaSalida: string | null;
  minutos: number | null;
  descuento: number | null;
  importeDescuento: number | null;
  importe: number | null;
  estado: string;
  idPlaza: number;
  idAbonado: number | null;
  idTarifa: number;
  idPromocion: number | null;

}

export interface ImporteActual {
  importe: number;
}

export interface FiltrosTicket {
  matricula?: string;
  estado?: string;
  desde?: string;
  hasta?: string;
}

export interface PaginaTickets<T = Ticket> {
  content: T[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}

export interface DescuentoTicket {
  idDescuento: number | null;
  idPromocion: number;
  minutos: number;
  aplicadoEn: string | null;
}

export interface DetalleTicket extends Ticket {
  descuentos: DescuentoTicket[];
}
