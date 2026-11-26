export interface Plaza {

  idPlaza: number;
  numero: number;
  planta: number;
  tipo: string;
  estado: string;

}

export interface DisponibilidadPlanta {
  planta: number;
  tipo: string;
  plazasLibres: number;
}
