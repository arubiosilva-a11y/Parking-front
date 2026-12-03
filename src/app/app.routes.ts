import { Routes } from '@angular/router';
import { acceso } from './guards/roles.guard';

import { Inicio } from './pages/inicio/inicio';
import { Disponibilidad } from './pages/disponibilidad/disponibilidad';
import { TarifaVigente } from './pages/tarifa-vigente/tarifa-vigente';

import { Login } from './pages/login/login';
import { Registro } from './pages/registro/registro';

export const routes: Routes = [
  { path: '', component: Inicio, title: 'Aparcamiento SafaReyes · ParkControl' },

  { path: 'disponibilidad', component: Disponibilidad, title: 'Disponibilidad de plazas · ParkControl' },
  { path: 'tarifa-vigente', component: TarifaVigente, title: 'Tarifa vigente · ParkControl' },
  { path: 'login', component: Login, title: 'Iniciar sesión · ParkControl' },
  { path: 'registro', component: Registro, title: 'Activar cuenta de abonado · ParkControl' },

  {
    path: 'panel', title: 'Resumen · ParkControl', ...acceso('ADMIN', 'OPERADOR', 'ABONADO'),
    loadComponent: () => import('./pages/panel/panel').then((m) => m.Panel),
  },
  {
    path: 'mis-estancias', title: 'Mis estancias · ParkControl', ...acceso('ABONADO'),
    loadComponent: () => import('./pages/mis-estancias/mis-estancias').then((m) => m.MisEstancias),
  },
  {
    path: 'entrada', title: 'Barrera de entrada · ParkControl', ...acceso('ADMIN', 'OPERADOR'),
    loadComponent: () => import('./pages/entrada/entrada').then((m) => m.Entrada),
  },
  { path: 'importe-ticket', redirectTo: 'cobro', pathMatch: 'full' },
  {
    path: 'cobro', title: 'Cajero · ParkControl', ...acceso('ADMIN', 'OPERADOR'),
    loadComponent: () => import('./pages/cobro/cobro').then((m) => m.Cobro),
  },
  {
    path: 'plazas/nueva', title: 'Nueva plaza · ParkControl', ...acceso('ADMIN'),
    loadComponent: () => import('./pages/alta-plaza/alta-plaza').then((m) => m.AltaPlaza),
  },
  {
    path: 'plazas', title: 'Mapa de plazas · ParkControl', ...acceso('ADMIN', 'OPERADOR'),
    loadComponent: () => import('./pages/plazas/plazas').then((m) => m.Plazas),
  },
  {
    path: 'tickets', title: 'Tickets · ParkControl', ...acceso('ADMIN', 'OPERADOR'),
    loadComponent: () => import('./pages/tickets/tickets').then((m) => m.Tickets),
  },
  {
    path: 'tarifas', title: 'Nueva tarifa · ParkControl', ...acceso('ADMIN'),
    loadComponent: () => import('./pages/tarifas/tarifas').then((m) => m.Tarifas),
  },
  {
    path: 'abonados', title: 'Alta de abonado · ParkControl', ...acceso('ADMIN'),
    loadComponent: () => import('./pages/abonados/abonados').then((m) => m.Abonados),
  },
  {
    path: 'informes', title: 'Informes del aparcamiento · ParkControl', ...acceso('ADMIN'),
    loadComponent: () => import('./pages/informes/informes').then((m) => m.Informes),
  },
  { path: '**', redirectTo: '' },
];
