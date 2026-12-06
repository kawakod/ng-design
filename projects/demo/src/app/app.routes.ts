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
  {
    path: 'dialog',
    title: 'Dialog · ng-design',
    loadComponent: () => import('./pages/dialog/dialog').then((m) => m.DialogPage),
  },
  {
    path: 'drawer',
    title: 'Drawer · ng-design',
    loadComponent: () => import('./pages/drawer/drawer').then((m) => m.DrawerPage),
  },
  {
    path: 'tabs',
    title: 'Tabs · ng-design',
    loadComponent: () => import('./pages/tabs/tabs').then((m) => m.TabsPage),
  },
  {
    path: 'breadcrumb',
    title: 'Breadcrumb · ng-design',
    loadComponent: () => import('./pages/breadcrumb/breadcrumb').then((m) => m.BreadcrumbPage),
  },
  {
    path: 'pagination',
    title: 'Pagination · ng-design',
    loadComponent: () => import('./pages/pagination/pagination').then((m) => m.PaginationPage),
  },
  {
    path: 'nav-group',
    title: 'Nav group · ng-design',
    loadComponent: () => import('./pages/nav-group/nav-group').then((m) => m.NavGroupPage),
  },
  {
    path: 'command-list',
    title: 'Command list · ng-design',
    loadComponent: () => import('./pages/command-list/command-list').then((m) => m.CommandListPage),
  },
  {
    path: 'charts',
    title: 'Charts · ng-design',
    loadComponent: () => import('./pages/charts/charts').then((m) => m.ChartsPage),
  },
  {
    path: 'card',
    title: 'Card · ng-design',
    loadComponent: () => import('./pages/card/card').then((m) => m.CardPage),
  },
  {
    path: 'table',
    title: 'Table · ng-design',
    loadComponent: () => import('./pages/table/table').then((m) => m.TablePage),
  },
  {
    path: 'file-upload',
    title: 'File upload · ng-design',
    loadComponent: () => import('./pages/file-upload/file-upload').then((m) => m.FileUploadPage),
  },
  {
    path: 'image-cropper',
    title: 'Image cropper · ng-design',
    loadComponent: () =>
      import('./pages/image-cropper/image-cropper').then((m) => m.ImageCropperPage),
  },
  { path: '**', redirectTo: 'button' },
];
