import { Translations } from '../../core/i18n/translations';

const en = {
  dot: 'Dot',
  notificationsNew: 'Notifications, new',
  counter: 'Counter',
  inbox: 'Inbox',
  counterHint: '3 shows 3, 120 shows 99+ and 0 hides the badge.',
  max: 'Max',
  colors: 'Colors',
  label: 'Screen reader label',
  unreadLabel: (count: number) => `${count} unread notifications`,
  notificationsUnread: (count: number) => `Notifications, ${count} unread`,
  labelHint:
    'When the host has aria-label or aria-labelledby, that name replaces the badge text, so put the count in the aria-label (second example). The console warns in dev mode otherwise.',
  dynamic: 'Dynamic',
  add: 'Add',
  clear: 'Clear',
  noUnread: 'No unread notifications',
  dynamicHint:
    'The badge is not a live region: the app announces the change once, in a single status region.',
};

export const BADGE_I18N: Translations<typeof en> = {
  en,
  'pt-BR': {
    dot: 'Ponto',
    notificationsNew: 'Notificações, há novidades',
    counter: 'Contador',
    inbox: 'Caixa de entrada',
    counterHint: '3 mostra 3, 120 mostra 99+ e 0 oculta o badge.',
    max: 'Limite',
    colors: 'Cores',
    label: 'Rótulo para leitor de tela',
    unreadLabel: (count: number) => `${count} notificações não lidas`,
    notificationsUnread: (count: number) => `Notificações, ${count} não lidas`,
    labelHint:
      'Quando o host tem aria-label ou aria-labelledby, esse nome substitui o texto do badge, então coloque a contagem no aria-label (segundo exemplo). Caso contrário, o console avisa em modo de desenvolvimento.',
    dynamic: 'Dinâmico',
    add: 'Adicionar',
    clear: 'Limpar',
    noUnread: 'Nenhuma notificação não lida',
    dynamicHint:
      'O badge não é uma live region: o app anuncia a mudança uma vez, numa única região de status.',
  },
};
