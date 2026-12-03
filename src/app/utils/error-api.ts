import { HttpErrorResponse } from '@angular/common/http';

export function mensajeApi(error: unknown, alternativa: string): string {
  if (!(error instanceof HttpErrorResponse)) {
    return alternativa;
  }

  const detalle = error.error?.detail;
  if (typeof detalle === 'string' && detalle.trim()) {
    return detalle;
  }
  if (error.status === 403) {
    return 'Tu cuenta no tiene permiso para realizar esta acción.';
  }
  if (error.status === 503) {
    return `${alternativa} El servicio no está disponible en este momento. Inténtalo más tarde.`;
  }
  return alternativa;
}
