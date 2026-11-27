export interface RecaudacionDia {
  fecha: string;
  total: number;
}

export interface OcupacionPlanta {
  planta: number;
  totalPlazas: number;
  plazasOcupadas: number;
  porcentajeOcupacion: number;
  estanciaMediaMinutos: number;
}
