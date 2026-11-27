import { HttpClient } from '@angular/common/http';
import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Credenciales, RegistroAbonado, RespuestaSesion, Sesion, Usuario } from '../models/usuario';

const CLAVE_SESION = 'parkcontrol.sesion';

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly url = environment.apiUrl + '/auth';
  private readonly estado = signal<Sesion | null>(null);
  private caducidad?: ReturnType<typeof setTimeout>;
  readonly sesion = this.estado.asReadonly();

  constructor() {
    this.cargarSesion();
    inject(DestroyRef).onDestroy(() => clearTimeout(this.caducidad));
  }

  iniciar(credenciales: Credenciales): Observable<RespuestaSesion> {
    const inicioPeticion = Date.now();
    return this.http.post<RespuestaSesion>(this.url + '/login', credenciales).pipe(
      tap(({ token, nombre, rol, expiraEnSegundos }) => {
        const sesion = { token, nombre, rol, expiraEn: inicioPeticion + expiraEnSegundos * 1000 };
        if (!this.esSesionVigente(sesion)) {
          throw new Error('Respuesta de sesión inválida o caducada.');
        }
        try {
          sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
        } catch {
          // La sesión continúa en memoria si el navegador bloquea el almacenamiento.
        }
        this.activar(sesion);
      }),
    );
  }

  registrar(datos: RegistroAbonado): Observable<Usuario> {
    return this.http.post<Usuario>(this.url + '/registro', datos);
  }

  obtenerSesionVigente(): Sesion | null {
    const sesion = this.estado();
    return sesion && sesion.expiraEn > Date.now() ? sesion : null;
  }

  cerrarSesion(token?: string): void {
    if (token !== undefined && this.estado()?.token !== token) {
      return;
    }

    clearTimeout(this.caducidad);
    this.estado.set(null);
    this.borrarSesionGuardada();
    if (this.router.routerState.snapshot.root.firstChild?.data['roles']) {
      void this.router.navigate(['/login']);
    }
  }

  private cargarSesion(): void {
    try {
      const guardada: unknown = JSON.parse(sessionStorage.getItem(CLAVE_SESION) ?? 'null');
      if (this.esSesionVigente(guardada)) {
        this.activar(guardada);
        return;
      }
    } catch {
      // Un registro inválido o inaccesible equivale a una sesión cerrada.
    }
    this.borrarSesionGuardada();
  }

  private borrarSesionGuardada(): void {
    try {
      sessionStorage.removeItem(CLAVE_SESION);
    } catch {
      // La sesión en memoria ya se ha cerrado.
    }
  }

  private activar(sesion: Sesion): void {
    clearTimeout(this.caducidad);
    this.estado.set(sesion);
    this.caducidad = setTimeout(() => this.cerrarSesion(sesion.token), sesion.expiraEn - Date.now());
  }

  private esSesionVigente(valor: unknown): valor is Sesion {
    if (typeof valor !== 'object' || valor === null) {
      return false;
    }
    const { token, nombre, rol, expiraEn } = valor as Partial<Sesion>;
    return typeof token === 'string' && token.length > 0 && typeof nombre === 'string' &&
      (rol === 'ADMIN' || rol === 'OPERADOR' || rol === 'ABONADO') &&
      typeof expiraEn === 'number' && Number.isFinite(expiraEn) && expiraEn > Date.now();
  }
}
