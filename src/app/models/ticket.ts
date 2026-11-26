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
