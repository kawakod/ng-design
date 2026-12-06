import { Translations } from '../../i18n/translations';

const en = {
  skip: 'Skip to content',
  home: 'ng-design, home',
  openNav: 'Open navigation',
  closeNav: 'Close navigation',
  searchLabel: 'Search components',
  searchPlaceholder: 'E.g. button, kw-tabs…',
  clearSearch: 'Clear search',
  found: (count: number) => `${count} ${count === 1 ? 'component' : 'components'} found`,
  sideNav: 'Components',
  categories: 'Categories',
  expandAll: 'Expand all',
  collapseAll: 'Collapse all',
  /** Frase em partes, para manter os exemplos em destaque no template. */
  empty: {
    before: (query: string) => `No components match “${query}”. Try a name like`,
    middle: 'or a selector like',
    after: '.',
  },
  pager: 'Component navigation',
  previous: 'Previous',
  next: 'Next',
};

export const DOCS_LAYOUT_I18N: Translations<typeof en> = {
  en,
  'pt-BR': {
    skip: 'Pular para o conteúdo',
    home: 'ng-design, início',
    openNav: 'Abrir navegação',
    closeNav: 'Fechar navegação',
    searchLabel: 'Buscar componente',
    searchPlaceholder: 'Ex.: button, kw-tabs…',
    clearSearch: 'Limpar busca',
    found: (count: number) =>
      `${count} ${count === 1 ? 'componente encontrado' : 'componentes encontrados'}`,
    sideNav: 'Componentes',
    categories: 'Categorias',
    expandAll: 'Expandir tudo',
    collapseAll: 'Recolher tudo',
    empty: {
      before: (query: string) => `Nenhum componente corresponde a “${query}”. Tente um nome como`,
      middle: 'ou um seletor como',
      after: '.',
    },
    pager: 'Navegação entre componentes',
    previous: 'Anterior',
    next: 'Próximo',
  },
};
