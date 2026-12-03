import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-paginador',
  templateUrl: './paginador.html',
  styleUrl: './paginador.scss',
})
export class Paginador {
  readonly pagina = input.required<number>();
  readonly totalPaginas = input.required<number>();
  readonly etiqueta = input.required<string>();
  readonly totalResultados = input<number>();
  readonly tamanoPagina = input<number>();
  readonly resultadosEnPagina = input<number>();
  protected readonly rango = computed(() => {
    const total = this.totalResultados();
    const tamano = this.tamanoPagina();
    const cantidad = this.resultadosEnPagina();
    if (total === undefined || tamano === undefined || cantidad === undefined) return '';
    if (!total) return '0 resultados';
    const desplazamiento = this.pagina() * tamano;
    return cantidad ? `${desplazamiento + 1}–${desplazamiento + cantidad} de ${total} resultados` : `${total} resultados`;
  });

  readonly paginaCambiada = output<number>();

  protected readonly paginasVisibles = computed(() => {
    const total = this.totalPaginas();
    if (total <= 5) {
      return Array.from({ length: total }, (_, pagina) => pagina);
    }

    const inicio = Math.max(0, Math.min(this.pagina() - 1, total - 3));
    const indices = [...new Set([0, inicio, inicio + 1, inicio + 2, total - 1])];
    const visibles: (number | string)[] = [indices[0]];

    for (let posicion = 1; posicion < indices.length; posicion++) {
      const anterior = indices[posicion - 1];
      const pagina = indices[posicion];
      if (pagina - anterior === 2) {
        visibles.push(anterior + 1);
      } else if (pagina - anterior > 2) {
        visibles.push(`salto-${anterior}`);
      }
      visibles.push(pagina);
    }
    return visibles;
  });

  protected irA(pagina: number): void {
    if (pagina >= 0 && pagina < this.totalPaginas() && pagina !== this.pagina()) {
      this.paginaCambiada.emit(pagina);
    }
  }
}
