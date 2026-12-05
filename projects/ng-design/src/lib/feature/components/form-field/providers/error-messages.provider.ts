import { Provider } from '@angular/core';

import { KW_ERROR_MESSAGES } from '../types/error-messages.token';
import { KwErrorMessages } from '../types/error-messages.types';

/**
 * Mensagens automáticas do `<kw-form-field>`, por chave de erro em minúsculas (`required`,
 * `minlength`...) e `default`. A mensagem do próprio erro (`error.message`) tem prioridade.
 */
export function provideKwErrorMessages(messages: KwErrorMessages): Provider {
  return { provide: KW_ERROR_MESSAGES, useValue: messages };
}
