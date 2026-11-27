import { inject } from '@angular/core';
import { CanActivateFn, Route, Router } from '@angular/router';
import { Rol } from '../models/usuario';
import { Auth } from '../services/auth';

const requiereRol: CanActivateFn = (route, state) => {
  const sesion = inject(Auth).obtenerSesionVigente();
  const router = inject(Router);
  if (!sesion) {
    return router.createUrlTree(['/login'], { queryParams: { volver: state.url } });
  }
  const roles: Rol[] = route.data['roles'];
  return roles.includes(sesion.rol) || router.createUrlTree(['/']);
};

export function acceso(...roles: Rol[]): Pick<Route, 'canActivate' | 'data'> {
  return { canActivate: [requiereRol], data: { roles } };
}
