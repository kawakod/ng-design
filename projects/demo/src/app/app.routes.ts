import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/button/button').then((m) => m.ButtonPage),
  },
  { path: '**', redirectTo: '' },
];
