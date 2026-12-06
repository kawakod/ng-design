import { Translations } from '../../../../core/i18n/translations';

const en = {
  copyCommand: (command: string) => `Copy command ${command}`,
  cup: 'Coffee cup drawn in terminal characters, with the code symbol in the middle and steam rising',
  package: 'package',
  version: 'version',
  for: 'for',
  status: 'status',
  ready: 'ready to serve',
  comment: '# install ng-design in your Angular project',
};

export const TERMINAL_CARD_I18N: Translations<typeof en> = {
  en,
  'pt-BR': {
    copyCommand: (command: string) => `Copiar comando ${command}`,
    cup: 'Xícara de café desenhada em caracteres de terminal, com o símbolo de código no centro e vapor subindo',
    package: 'pacote',
    version: 'versão',
    for: 'para',
    status: 'status',
    ready: 'pronto para servir',
    comment: '# instale a ng-design no seu projeto Angular',
  },
};
