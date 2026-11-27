export interface Abonado {

  idAbonado: number;
  nombre: string;
  email: string;
  matricula: string;
  fechaIni: string;
  fechaFin: string;

}

export type AltaAbonado = Omit<Abonado, 'idAbonado'>;

export interface ActivacionAbonado {
  codigo: string;
  expiraEn: string;
}
