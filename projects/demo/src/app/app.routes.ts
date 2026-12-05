import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'button' },
  {
    path: 'button',
    title: 'Button · ng-design',
    loadComponent: () => import('./pages/button/button').then((m) => m.ButtonPage),
  },
  {
    path: 'icon',
    title: 'Icon · ng-design',
    loadComponent: () => import('./pages/icon/icon').then((m) => m.IconPage),
  },
  {
    path: 'spinner',
    title: 'Spinner · ng-design',
    loadComponent: () => import('./pages/spinner/spinner').then((m) => m.SpinnerPage),
  },
  {
    path: 'menu',
    title: 'Menu · ng-design',
    loadComponent: () => import('./pages/menu/menu').then((m) => m.MenuPage),
  },
  {
    path: 'form-field',
    title: 'Form field · ng-design',
    loadComponent: () => import('./pages/form-field/form-field').then((m) => m.FormFieldPage),
  },
  {
    path: 'textarea',
    title: 'Textarea · ng-design',
    loadComponent: () => import('./pages/textarea/textarea').then((m) => m.TextareaPage),
  },
  {
    path: 'select',
    title: 'Select · ng-design',
    loadComponent: () => import('./pages/select/select').then((m) => m.SelectPage),
  },
  {
    path: 'input-group',
    title: 'Input group · ng-design',
    loadComponent: () => import('./pages/input-group/input-group').then((m) => m.InputGroupPage),
  },
  {
    path: 'checkbox',
    title: 'Checkbox · ng-design',
    loadComponent: () => import('./pages/checkbox/checkbox').then((m) => m.CheckboxPage),
  },
  {
    path: 'radio',
    title: 'Radio · ng-design',
    loadComponent: () => import('./pages/radio/radio').then((m) => m.RadioPage),
  },
  {
    path: 'choice',
    title: 'Choice · ng-design',
    loadComponent: () => import('./pages/choice/choice').then((m) => m.ChoicePage),
  },
  {
    path: 'choice-group',
    title: 'Choice group · ng-design',
    loadComponent: () => import('./pages/choice-group/choice-group').then((m) => m.ChoiceGroupPage),
  },
  {
    path: 'alert',
    title: 'Alert · ng-design',
    loadComponent: () => import('./pages/alert/alert').then((m) => m.AlertPage),
  },
  {
    path: 'avatar',
    title: 'Avatar · ng-design',
    loadComponent: () => import('./pages/avatar/avatar').then((m) => m.AvatarPage),
  },
  {
    path: 'badge',
    title: 'Badge · ng-design',
    loadComponent: () => import('./pages/badge/badge').then((m) => m.BadgePage),
  },
  {
    path: 'status',
    title: 'Status · ng-design',
    loadComponent: () => import('./pages/status/status').then((m) => m.StatusPage),
  },
  {
    path: 'tooltip',
    title: 'Tooltip · ng-design',
    loadComponent: () => import('./pages/tooltip/tooltip').then((m) => m.TooltipPage),
  },
  { path: '**', redirectTo: 'button' },
];
