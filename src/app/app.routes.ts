import { Routes } from '@angular/router';

import { Inicio } from './pages/inicio/inicio';
import { Disponibilidad } from './pages/disponibilidad/disponibilidad';
import { TarifaVigente } from './pages/tarifa-vigente/tarifa-vigente';

import { Login } from './pages/login/login';
import { Registro } from './pages/registro/registro';
import { MisEstancias } from './pages/mis-estancias/mis-estancias';

import { Entrada } from './pages/entrada/entrada';
import { Cobro } from './pages/cobro/cobro';
import { Plazas } from './pages/plazas/plazas';
import { Tickets } from './pages/tickets/tickets';

import { Tarifas } from './pages/tarifas/tarifas';
import { AltaPlaza } from './pages/alta-plaza/alta-plaza';
import { Abonados } from './pages/abonados/abonados';
import { Informes } from './pages/informes/informes';

export const routes: Routes = [

  { path: '', component: Inicio },

  { path: 'disponibilidad', component: Disponibilidad },
  { path: 'tarifa-vigente', component: TarifaVigente },

  { path: 'login', component: Login },
  { path: 'registro', component: Registro },
  { path: 'mis-estancias', component: MisEstancias },

  { path: 'entrada', component: Entrada },
  { path: 'importe-ticket', redirectTo: 'cobro', pathMatch: 'full' },
  { path: 'cobro', component: Cobro },
  { path: 'plazas/nueva', component: AltaPlaza },
  { path: 'plazas', component: Plazas },
  { path: 'tickets', component: Tickets },

  { path: 'tarifas', component: Tarifas },
  { path: 'abonados', component: Abonados },
  { path: 'informes', component: Informes },

  { path: '**', redirectTo: '' }

];
