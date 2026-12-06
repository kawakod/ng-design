import { Routes } from '@angular/router';
import { CATALOG_ITEMS } from './core/catalog/catalog';
import { Translations } from './core/i18n/translations';
import { DocsLayout } from './core/layout/docs-layout/docs-layout';

/** `data.title` é lido pelo `I18nTitleStrategy`, que troca o título junto com o idioma. */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    data: {
      title: {
        en: 'ng-design · Angular components',
        'pt-BR': 'ng-design · Componentes Angular',
      } satisfies Translations<string>,
    },
    loadComponent: () => import('./pages/home/home').then((m) => m.HomePage),
  },
  {
    path: '',
    component: DocsLayout,
    children: CATALOG_ITEMS.map((item) => ({
      path: item.slug,
      data: {
        title: {
          en: `${item.name} · ng-design`,
          'pt-BR': `${item.name} · ng-design`,
        } satisfies Translations<string>,
      },
      loadComponent: item.load,
    })),
  },
  { path: '**', redirectTo: '' },
];
