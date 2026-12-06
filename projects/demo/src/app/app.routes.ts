import { Routes } from '@angular/router';
import { CATALOG_ITEMS } from './core/catalog/catalog';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: CATALOG_ITEMS[0].slug },
  ...CATALOG_ITEMS.map((item) => ({
    path: item.slug,
    title: `${item.name} · ng-design`,
    loadComponent: item.load,
  })),
  { path: '**', redirectTo: CATALOG_ITEMS[0].slug },
];
