import { Translations } from '../../core/i18n/translations';

const en = {
  positions: 'Positions',
  opens: (position: string) => `Opens ${position}`,
  positionsDefault: '(default),',
  and: 'and',
  positionsHint:
    'A mouse hover shows it after 300 ms; keyboard focus shows it right away. Touch does not open it, so never put essential information in a tooltip.',
  delay: 'Delay',
  showsRightAway: 'Shows right away',
  noDelay: 'No delay',
  delayHint: 'sets the hover delay, in milliseconds.',
  disabled: 'Disabled',
  neverShows: 'Never shows',
  tooltipDisabled: 'Tooltip disabled',
  disabledHint: 'keeps it hidden, even on hover and focus, and removes it from',
  flip: 'Flip at the edge',
  flipTooltip: 'No room on the left, so I open on the right',
  edge: 'Edge',
  flipHintStart:
    'When the requested side has no room, the tooltip opens on the opposite side, and it always stays inside the window. This button asks for',
  flipHintEnd:
    '; with the button at the left edge of the window (a narrow window), it opens on the right.',
  iconOnly: 'Icon-only button',
  delete: 'Delete',
  iconOnlyHintThe: 'The',
  iconOnlyHintMiddle: 'equals the tooltip text, so the tooltip is not linked by',
  iconOnlyHintEnd:
    'and screen readers do not read it twice. The tooltip never replaces the accessible name.',
  disabledButton: 'Disabled button',
  publishTooltip: 'Fill in the required fields to publish',
  publish: 'Publish',
  disabledButtonHintWith: 'With',
  disabledButtonHintMiddle:
    ', the button stays focusable and receives pointer events, so the tooltip can explain why it is unavailable. A native',
  disabledButtonHintEnd:
    'receives neither pointer events nor focus, and its tooltip would never show.',
  keyboard: 'Keyboard',
  keyboardHint:
    'Tab to an element to show its tooltip and press Esc to hide it. With the mouse, you can move the pointer onto the tooltip to keep it open.',
};

export const TOOLTIP_I18N: Translations<typeof en> = {
  en,
  'pt-BR': {
    positions: 'Posições',
    opens: (position: string) => `Abre em ${position}`,
    positionsDefault: '(padrão),',
    and: 'e',
    positionsHint:
      'Com o mouse, aparece depois de 300 ms; com o foco do teclado, aparece na hora. O toque não abre o tooltip, então nunca coloque informação essencial nele.',
    delay: 'Atraso',
    showsRightAway: 'Aparece na hora',
    noDelay: 'Sem atraso',
    delayHint: 'define o atraso do hover, em milissegundos.',
    disabled: 'Desabilitado',
    neverShows: 'Nunca aparece',
    tooltipDisabled: 'Tooltip desabilitado',
    disabledHint: 'mantém o tooltip escondido, mesmo com hover e foco, e o remove do',
    flip: 'Inversão na borda',
    flipTooltip: 'Sem espaço à esquerda, então abro à direita',
    edge: 'Borda',
    flipHintStart:
      'Quando o lado pedido não tem espaço, o tooltip abre no lado oposto, e sempre fica dentro da janela. Este botão pede',
    flipHintEnd:
      '; com o botão na borda esquerda da janela (uma janela estreita), ele abre à direita.',
    iconOnly: 'Botão só com ícone',
    delete: 'Excluir',
    iconOnlyHintThe: 'O',
    iconOnlyHintMiddle: 'é igual ao texto do tooltip, então o tooltip não é ligado por',
    iconOnlyHintEnd:
      'e os leitores de tela não o leem duas vezes. O tooltip nunca substitui o nome acessível.',
    disabledButton: 'Botão desabilitado',
    publishTooltip: 'Preencha os campos obrigatórios para publicar',
    publish: 'Publicar',
    disabledButtonHintWith: 'Com',
    disabledButtonHintMiddle:
      ', o botão continua focável e recebe eventos de ponteiro, então o tooltip pode explicar por que ele está indisponível. Um',
    disabledButtonHintEnd:
      'nativo não recebe eventos de ponteiro nem foco, e o tooltip dele nunca apareceria.',
    keyboard: 'Teclado',
    keyboardHint:
      'Chegue a um elemento com Tab para mostrar o tooltip e pressione Esc para escondê-lo. Com o mouse, dá para mover o ponteiro até o tooltip para mantê-lo aberto.',
  },
};
