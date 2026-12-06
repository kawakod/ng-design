import { Translations } from '../../core/i18n/translations';

const en = {
  sizes: 'Sizes',
  initials: 'Initials',
  initialsHint:
    'Automatic initials use the first letter of the first and the last word; initials always wins.',
  photo: 'Photo',
  broken: 'Broken image',
  brokenHint: 'Falls back to the initials, also on the prerendered page.',
  decorative: 'Decorative',
  decorativeHint:
    'Next to the written name, decorative avoids the screen reader saying the name twice.',
  badge: 'With badge',
  unread: (count: number) => `${count} unread notifications`,
  badgeHint: 'The avatar does not clip its content, so the badge shows whole.',
};

export const AVATAR_I18N: Translations<typeof en> = {
  en,
  'pt-BR': {
    sizes: 'Tamanhos',
    initials: 'Iniciais',
    initialsHint:
      'As iniciais automáticas usam a primeira letra da primeira e da última palavra; initials sempre tem prioridade.',
    photo: 'Foto',
    broken: 'Imagem quebrada',
    brokenHint: 'Volta às iniciais, também na página pré-renderizada.',
    decorative: 'Decorativo',
    decorativeHint:
      'Ao lado do nome escrito, decorative evita que o leitor de tela diga o nome duas vezes.',
    badge: 'Com badge',
    unread: (count: number) => `${count} notificações não lidas`,
    badgeHint: 'O avatar não corta o conteúdo, então o badge aparece inteiro.',
  },
};
