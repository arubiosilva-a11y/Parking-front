export interface Ticket {

  idTicket: number;
  matricula: string;
  horaEntrada: string;
  horaSalida: string | null;
  minutos: number | null;
  descuento: number | null;
  importeDescuento: number | null;
  estado: string;

}
