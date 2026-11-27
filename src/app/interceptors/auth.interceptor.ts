import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Auth } from '../services/auth';

export const enviarToken: HttpInterceptorFn = (peticion, siguiente) => {
  const ruta = peticion.url.split('?')[0];
  const api = environment.apiUrl;
  if (!ruta.startsWith(api + '/') || ruta.startsWith(api + '/auth/') ||
      ruta === api + '/plazas/disponibilidad' || ruta === api + '/tarifas/vigente') {
    return siguiente(peticion);
  }

  const auth = inject(Auth);
  const sesion = auth.obtenerSesionVigente();
  if (!sesion) {
    return siguiente(peticion);
  }
  return siguiente(peticion.clone({ setHeaders: { Authorization: `Bearer ${sesion.token}` } })).pipe(
    tap({
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          auth.cerrarSesion(sesion.token);
        }
      },
    }),
  );
};
