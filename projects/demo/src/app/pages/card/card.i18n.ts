import { Translations } from '../../core/i18n/translations';

const en = {
  basic: 'Basic',
  signIn: 'Sign in',
  signInText: 'Enter your credentials to access your account.',
  asSection: 'As a section',
  resetPassword: 'Reset password',
  resetPasswordText: 'We will send a link to your email.',
  asSectionHintBefore: 'The ',
  asSectionHintAfter: ' turns the section into a named region for screen readers.',
  tokens: 'Tokens',
  customTokens: 'Custom tokens',
  customTokensText: 'Radius, padding and shadow come from CSS custom properties.',
  appClass: 'App class',
  appClassWins: 'App class wins',
  appClassTextBefore: 'The app class overrides the default style without ',
  appClassTextAfter: '.',
};

export const CARD_I18N: Translations<typeof en> = {
  en,
  'pt-BR': {
    basic: 'Básico',
    signIn: 'Entrar',
    signInText: 'Informe suas credenciais para acessar sua conta.',
    asSection: 'Como seção',
    resetPassword: 'Redefinir senha',
    resetPasswordText: 'Vamos enviar um link para o seu e-mail.',
    asSectionHintBefore: 'O ',
    asSectionHintAfter: ' transforma a seção em uma região nomeada para leitores de tela.',
    tokens: 'Tokens',
    customTokens: 'Tokens próprios',
    customTokensText: 'Raio, espaçamento interno e sombra vêm de propriedades CSS.',
    appClass: 'Classe do app',
    appClassWins: 'A classe do app vence',
    appClassTextBefore: 'A classe do app sobrescreve o estilo padrão sem ',
    appClassTextAfter: '.',
  },
};
