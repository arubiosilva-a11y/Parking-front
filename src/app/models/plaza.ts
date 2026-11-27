export type EstadoPlaza = 'LIBRE' | 'OCUPADO' | 'BLOQUEADA';

export interface Plaza {

  idPlaza: number;
  numero: number;
  planta: number;
  tipo: string;
  estado: EstadoPlaza;

}

export interface DisponibilidadPlanta {
  planta: number;
  tipo: string;
  plazasLibres: number;
}
