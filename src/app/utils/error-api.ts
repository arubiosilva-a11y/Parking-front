import { HttpErrorResponse } from '@angular/common/http';

export function mensajeApi(error: unknown, alternativa: string): string {
  if (!(error instanceof HttpErrorResponse)) {
    return alternativa;
  }

  const detalle = error.error?.detail;
  return typeof detalle === 'string' && detalle.trim() ? detalle : alternativa;
}
