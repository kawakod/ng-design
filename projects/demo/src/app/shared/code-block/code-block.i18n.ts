import { Translations } from '../../core/i18n/translations';

const en = {
  copy: 'Copy',
  copied: 'Copied',
  copyLabel: (label: string) => `Copy ${label}`,
  copyCode: 'Copy code',
  region: (label: string) => `${label} example`,
  code: 'Code',
  copiedMessage: 'Copied to clipboard',
  failedMessage: 'Copy failed',
};

export const CODE_BLOCK_I18N: Translations<typeof en> = {
  en,
  'pt-BR': {
    copy: 'Copiar',
    copied: 'Copiado',
    copyLabel: (label: string) => `Copiar ${label}`,
    copyCode: 'Copiar código',
    region: (label: string) => `Exemplo de ${label}`,
    code: 'código',
    copiedMessage: 'Copiado para a área de transferência',
    failedMessage: 'Não foi possível copiar',
  },
};
