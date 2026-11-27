export type Rol = 'ADMIN' | 'OPERADOR' | 'ABONADO';

export interface Usuario {

  idUsuario: number;
  nombre: string;
  email: string;
  rol: Rol;

}

export interface Credenciales {
  email: string;
  password: string;
}

export interface RegistroAbonado extends Credenciales {
  confirmPassword: string;
  codigo: string;
}

export interface RespuestaSesion {
  token: string;
  tipo: 'Bearer';
  expiraEnSegundos: number;
  nombre: string;
  rol: Rol;
}

export interface Sesion {
  token: string;
  expiraEn: number;
  nombre: string;
  rol: Rol;
}
