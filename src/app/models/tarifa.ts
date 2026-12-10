export interface Tarifa {

  idTarifa: number;
  precioMin: number;
  minCortesia: number;
  horasMaximas: number;
  fechaAplicacion: string;

}

export type AltaTarifa = Omit<Tarifa, 'idTarifa'>;

export interface CatalogoTarifas {
  tarifas: Tarifa[];
  idTarifaVigente: number | null;
}
