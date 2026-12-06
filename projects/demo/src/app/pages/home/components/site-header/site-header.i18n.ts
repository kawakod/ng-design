import { Translations } from '../../../../core/i18n/translations';

const en = {
  home: 'ng-design, home',
  nav: 'Main',
  components: 'Components',
  repository: 'Repository',
};

export const SITE_HEADER_I18N: Translations<typeof en> = {
  en,
  'pt-BR': {
    home: 'ng-design, início',
    nav: 'Principal',
    components: 'Componentes',
    repository: 'Repositório',
  },
};
