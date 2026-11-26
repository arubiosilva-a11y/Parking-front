/** Normaliza y valida una matrícula española en el mismo formato que la API. */
export function validarMatricula(valor: string): string | null {
  const matricula = valor.replace(/\s+/g, '').toUpperCase();
  return /^[0-9]{4}[BCDFGHJKLMNPRSTVWXYZ]{3}$/.test(matricula) ? matricula : null;
}
