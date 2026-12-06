import { Translations } from '../../core/i18n/translations';

const en = {
  colors: 'Colors',
  colorsHint:
    'A static indicator, not a live region. Avoid colored status on soft backgrounds, where contrast drops below 4.5:1.',
  list: 'In a list',
  deploy: 'Deploy',
  inProgress: 'In progress',
  backup: 'Backup',
  paused: 'Paused',
  sync: 'Sync',
  failed: 'Failed',
  customSize: 'Custom size',
  largerDot: 'Larger dot and gap',
  customSizeHint: 'Uses --kw-status-dot-size: 10px and --kw-status-gap: 12px.',
};

export const STATUS_I18N: Translations<typeof en> = {
  en,
  'pt-BR': {
    colors: 'Cores',
    colorsHint:
      'Um indicador estático, não uma região ao vivo. Evite status colorido sobre fundos suaves, onde o contraste cai abaixo de 4,5:1.',
    list: 'Em uma lista',
    deploy: 'Deploy',
    inProgress: 'Em andamento',
    backup: 'Backup',
    paused: 'Pausado',
    sync: 'Sincronização',
    failed: 'Falhou',
    customSize: 'Tamanho próprio',
    largerDot: 'Ponto e espaçamento maiores',
    customSizeHint: 'Usa --kw-status-dot-size: 10px e --kw-status-gap: 12px.',
  },
};
