import { Translations } from '../../core/i18n/translations';

const en = {
  few: 'Few pages',
  fewHint: 'Three pages: all of them show, with no gap.',
  pagination: 'Pagination',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  page: 'Page',
  currentPage: (page: number) => `Current page: ${page}`,
  start: 'Start / middle',
  startHint:
    'Twenty pages, starting on page 1. Previous stays focusable with aria-disabled on the first page.',
  many: 'Many pages',
  manyHint: 'One hundred pages, starting in the middle, with siblings set to 1.',
  range: 'Range helper',
  rangeHint: 'with siblings set to 1. A number is a page; "…" is a gap that cannot be clicked.',
  rangeStart: 'Start (1 of 100)',
  rangeMiddle: 'Middle (50 of 100)',
  rangeEnd: 'End (100 of 100)',
  rangeSmall: 'Small pageCount (2 of 3)',
};

export const PAGINATION_I18N: Translations<typeof en> = {
  en,
  'pt-BR': {
    few: 'Poucas páginas',
    fewHint: 'Três páginas: todas aparecem, sem lacuna.',
    pagination: 'Paginação',
    previousPage: 'Página anterior',
    nextPage: 'Próxima página',
    page: 'Página',
    currentPage: (page: number) => `Página atual: ${page}`,
    start: 'Início / meio',
    startHint:
      'Vinte páginas, começando na página 1. Na primeira página, Anterior continua focável, com aria-disabled.',
    many: 'Muitas páginas',
    manyHint: 'Cem páginas, começando no meio, com siblings igual a 1.',
    range: 'Função de intervalo',
    rangeHint:
      'com siblings igual a 1. Um número é uma página; "…" é uma lacuna que não pode ser clicada.',
    rangeStart: 'Início (1 de 100)',
    rangeMiddle: 'Meio (50 de 100)',
    rangeEnd: 'Fim (100 de 100)',
    rangeSmall: 'pageCount pequeno (2 de 3)',
  },
};
