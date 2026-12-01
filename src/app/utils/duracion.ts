const minutosEnEspanol = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 });

/** Presenta en horas y minutos una duración registrada o una media devuelta por la API. */
export function formatearDuracion(minutos: number): string {
  const centesimas = Math.round(minutos * 100);
  const horas = Math.floor(centesimas / 6_000);
  const resto = minutosEnEspanol.format(centesimas % 6_000 / 100);
  return horas ? `${horas} h ${resto} min` : `${resto} min`;
}
