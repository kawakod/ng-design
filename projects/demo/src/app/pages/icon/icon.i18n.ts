import { Translations } from '../../core/i18n/translations';

const en = {
  registry: 'Registry',
  sizes: 'Sizes',
  noSize: 'no size (1.5rem)',
  context: 'Size inherited from the context',
  inherits: 'inherits 1rem',
  sizeWins: 'size="lg" wins over the context',
  a11y: 'Accessibility',
  deleteDecorative: 'Delete (decorative, next to text)',
  deleteItem: 'Delete item',
  withLabel: 'with label (role="img")',
};

export const ICON_I18N: Translations<typeof en> = {
  en,
  'pt-BR': {
    registry: 'Registro',
    sizes: 'Tamanhos',
    noSize: 'sem size (1.5rem)',
    context: 'Tamanho herdado do contexto',
    inherits: 'herda 1rem',
    sizeWins: 'size="lg" vale no contexto',
    a11y: 'Acessibilidade',
    deleteDecorative: 'Excluir (decorativo, ao lado de texto)',
    deleteItem: 'Excluir item',
    withLabel: 'com label (role="img")',
  },
};
