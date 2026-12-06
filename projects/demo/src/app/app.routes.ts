import { Routes } from '@angular/router';
import { CATALOG_ITEMS } from './core/catalog/catalog';
import { DocsLayout } from './core/layout/docs-layout/docs-layout';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'ng-design · Angular components',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomePage),
  },
  {
    path: '',
    component: DocsLayout,
    children: CATALOG_ITEMS.map((item) => ({
      path: item.slug,
      title: `${item.name} · ng-design`,
      loadComponent: item.load,
    })),
  },
  { path: '**', redirectTo: '' },
];
