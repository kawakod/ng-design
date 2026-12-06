import { CatalogCategory, CatalogItem } from './catalog.types';

/** Categorias na ordem do menu. */
export const CATALOG_CATEGORIES: readonly CatalogCategory[] = [
  { id: 'actions', label: { en: 'Actions', 'pt-BR': 'Ações' } },
  { id: 'forms', label: { en: 'Forms', 'pt-BR': 'Formulários' } },
  { id: 'data', label: { en: 'Data', 'pt-BR': 'Dados' } },
  { id: 'feedback', label: { en: 'Feedback', 'pt-BR': 'Feedback' } },
  { id: 'navigation', label: { en: 'Navigation', 'pt-BR': 'Navegação' } },
  { id: 'layout', label: { en: 'Layout', 'pt-BR': 'Layout' } },
];

/**
 * Componentes documentados, agrupados por categoria. Fonte única das rotas, do menu e da
 * navegação anterior/próximo, que segue esta ordem.
 */
export const CATALOG_ITEMS: readonly CatalogItem[] = [
  // Actions
  {
    slug: 'button',
    name: 'Button',
    category: 'actions',
    selector: 'button[kw-button]',
    load: () => import('../../pages/button/button').then((m) => m.ButtonPage),
  },
  {
    slug: 'menu',
    name: 'Menu',
    category: 'actions',
    selector: 'kw-menu',
    load: () => import('../../pages/menu/menu').then((m) => m.MenuPage),
  },
  {
    slug: 'command-list',
    name: 'Command list',
    category: 'actions',
    selector: 'kw-command-list',
    load: () => import('../../pages/command-list/command-list').then((m) => m.CommandListPage),
  },

  // Forms
  {
    slug: 'form-field',
    name: 'Form field',
    category: 'forms',
    selector: 'kw-form-field',
    load: () => import('../../pages/form-field/form-field').then((m) => m.FormFieldPage),
  },
  {
    slug: 'input-group',
    name: 'Input group',
    category: 'forms',
    selector: 'kw-input-group',
    load: () => import('../../pages/input-group/input-group').then((m) => m.InputGroupPage),
  },
  {
    slug: 'textarea',
    name: 'Textarea',
    category: 'forms',
    selector: 'textarea[kw-textarea]',
    load: () => import('../../pages/textarea/textarea').then((m) => m.TextareaPage),
  },
  {
    slug: 'select',
    name: 'Select',
    category: 'forms',
    selector: 'select[kw-select]',
    load: () => import('../../pages/select/select').then((m) => m.SelectPage),
  },
  {
    slug: 'checkbox',
    name: 'Checkbox',
    category: 'forms',
    selector: 'input[type="checkbox"][kw-checkbox]',
    load: () => import('../../pages/checkbox/checkbox').then((m) => m.CheckboxPage),
  },
  {
    slug: 'radio',
    name: 'Radio',
    category: 'forms',
    selector: 'input[type="radio"][kw-radio]',
    load: () => import('../../pages/radio/radio').then((m) => m.RadioPage),
  },
  {
    slug: 'choice',
    name: 'Choice',
    category: 'forms',
    selector: 'label[kw-choice]',
    load: () => import('../../pages/choice/choice').then((m) => m.ChoicePage),
  },
  {
    slug: 'choice-group',
    name: 'Choice group',
    category: 'forms',
    selector: 'fieldset[kw-choice-group]',
    load: () => import('../../pages/choice-group/choice-group').then((m) => m.ChoiceGroupPage),
  },
  {
    slug: 'file-upload',
    name: 'File upload',
    category: 'forms',
    selector: 'kw-file-upload',
    load: () => import('../../pages/file-upload/file-upload').then((m) => m.FileUploadPage),
  },
  {
    slug: 'image-cropper',
    name: 'Image cropper',
    category: 'forms',
    selector: 'kw-image-cropper',
    load: () => import('../../pages/image-cropper/image-cropper').then((m) => m.ImageCropperPage),
  },

  // Data
  {
    slug: 'table',
    name: 'Table',
    category: 'data',
    selector: 'table[kw-table]',
    load: () => import('../../pages/table/table').then((m) => m.TablePage),
  },
  {
    slug: 'pagination',
    name: 'Pagination',
    category: 'data',
    selector: 'kw-pagination',
    load: () => import('../../pages/pagination/pagination').then((m) => m.PaginationPage),
  },
  {
    slug: 'badge',
    name: 'Badge',
    category: 'data',
    selector: '[kwBadge]',
    load: () => import('../../pages/badge/badge').then((m) => m.BadgePage),
  },
  {
    slug: 'avatar',
    name: 'Avatar',
    category: 'data',
    selector: 'kw-avatar',
    load: () => import('../../pages/avatar/avatar').then((m) => m.AvatarPage),
  },
  {
    slug: 'charts',
    name: 'Charts',
    category: 'data',
    selector: 'kw-bar-chart, kw-line-chart, kw-pie-chart',
    load: () => import('../../pages/charts/charts').then((m) => m.ChartsPage),
  },

  // Feedback
  {
    slug: 'alert',
    name: 'Alert',
    category: 'feedback',
    selector: 'kw-alert',
    load: () => import('../../pages/alert/alert').then((m) => m.AlertPage),
  },
  {
    slug: 'status',
    name: 'Status',
    category: 'feedback',
    selector: 'kw-status',
    load: () => import('../../pages/status/status').then((m) => m.StatusPage),
  },
  {
    slug: 'spinner',
    name: 'Spinner',
    category: 'feedback',
    selector: 'kw-spinner',
    load: () => import('../../pages/spinner/spinner').then((m) => m.SpinnerPage),
  },
  {
    slug: 'tooltip',
    name: 'Tooltip',
    category: 'feedback',
    selector: '[kwTooltip]',
    load: () => import('../../pages/tooltip/tooltip').then((m) => m.TooltipPage),
  },
  {
    slug: 'dialog',
    name: 'Dialog',
    category: 'feedback',
    selector: 'kw-dialog',
    load: () => import('../../pages/dialog/dialog').then((m) => m.DialogPage),
  },

  // Navigation
  {
    slug: 'tabs',
    name: 'Tabs',
    category: 'navigation',
    selector: 'kw-tabs',
    load: () => import('../../pages/tabs/tabs').then((m) => m.TabsPage),
  },
  {
    slug: 'breadcrumb',
    name: 'Breadcrumb',
    category: 'navigation',
    selector: 'kw-breadcrumb',
    load: () => import('../../pages/breadcrumb/breadcrumb').then((m) => m.BreadcrumbPage),
  },
  {
    slug: 'nav-group',
    name: 'Nav group',
    category: 'navigation',
    selector: 'kw-nav-group',
    load: () => import('../../pages/nav-group/nav-group').then((m) => m.NavGroupPage),
  },

  // Layout
  {
    slug: 'card',
    name: 'Card',
    category: 'layout',
    selector: 'kw-card',
    load: () => import('../../pages/card/card').then((m) => m.CardPage),
  },
  {
    slug: 'drawer',
    name: 'Drawer',
    category: 'layout',
    selector: 'kw-drawer',
    load: () => import('../../pages/drawer/drawer').then((m) => m.DrawerPage),
  },
  {
    slug: 'icon',
    name: 'Icon',
    category: 'layout',
    selector: 'kw-icon',
    load: () => import('../../pages/icon/icon').then((m) => m.IconPage),
  },
];
