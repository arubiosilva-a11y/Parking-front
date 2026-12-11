import { Component, input } from '@angular/core';

@Component({
  selector: 'app-icono',
  template: `
    <svg class="icono" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path [attr.d]="trazos[nombre()]" />
    </svg>
  `,
})
export class Icono {
  protected readonly trazos = {
    inicio: 'M3 10 12 3l9 7v10H3z M9 20v-6h6v6',
    resumen: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    entrada: 'M3 4h12v5 M15 15v5H3z M8 12h13m-4-4 4 4-4 4',
    cajero: 'M3 5h18v14H3z M3 10h18 M7 15h4',
    plazas: 'M3 4h18v16H3z M9 4v16 M15 4v16',
    tickets: 'M3 5h18v4a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6z M14 9h.01 M14 12h.01 M14 15h.01',
    alta: 'M4 4h16v16H4z M8 12h8 M12 8v8',
    tarifas: 'M3 3h8l10 10-8 8L3 11z M7.5 7.5h.01',
    abonados: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M22 21v-2a4 4 0 0 0-3-4',
    informes: 'M3 3v18h18 M8 16v-3 M13 16V8 M18 16V5',
    salir: 'M10 4H4v16h6 M9 12h12m-4-4 4 4-4 4',
    menu: 'M4 5h16v14H4z M9 5v14',
    coche: 'M4 11l2-5h12l2 5 M4 17v2m16-2v2 M3 11h18v6H3z M7 14h.01 M17 14h.01',
    moto: 'M8 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M22 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M12 16l4-9h-3 M5 16l4-5h5',
    accesible: 'M13 4a1 1 0 1 0-2 0 1 1 0 0 0 2 0z M12 7v7h5l3 5 M12 10h5 M9 10a5 5 0 1 0 6 8',
    tabla: 'M3 4h18v16H3z M3 9h18 M3 14h18 M9 9v11',
    detalle: 'M4 3h12l4 4v14H4z M8 11h8 M8 15h6',
    calendario: 'M4 6h16v15H4z M4 10h16 M8 3v6 M16 3v6',
    hora: 'M12 7v5l3 2 M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18',
    cerrar: 'M6 6l12 12M18 6L6 18',
    anterior: 'M14 6l-6 6 6 6',
    siguiente: 'M10 6l6 6-6 6',
    anioAnterior: 'M11 6l-6 6 6 6 M19 6l-6 6 6 6',
    anioSiguiente: 'M5 6l6 6-6 6 M13 6l6 6-6 6',
  } as const;
  readonly nombre = input.required<keyof typeof this.trazos>();
}
