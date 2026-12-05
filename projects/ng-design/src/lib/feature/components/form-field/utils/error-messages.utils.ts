import { ValidationErrors } from '@angular/forms';
import { ValidationError } from '@angular/forms/signals';

import {
  KwErrorMessage,
  KwErrorMessages,
  KwErrorParams,
  KwNormalizedError,
} from '../types/error-messages.types';

/** Normalização dos erros dos dois tipos de formulário e escolha da mensagem automática. */
export class KwErrorMessagesUtils {
  static normalizeReactiveErrors(errors: ValidationErrors | null): KwNormalizedError[] {
    return Object.entries(errors ?? {}).map(([key, value]) => ({
      key: key.toLowerCase(),
      params: typeof value === 'object' && value !== null ? value : {},
    }));
  }

  static normalizeSignalErrors(errors: readonly ValidationError[]): KwNormalizedError[] {
    return errors.map((error) => {
      const params: KwErrorParams = { ...error };
      const { kind, message } = error;
      if (kind === 'minLength' || kind === 'maxLength') {
        params['requiredLength'] = (error as unknown as Record<string, unknown>)[kind];
      }
      return { key: kind.toLowerCase(), params, message };
    });
  }

  /**
   * Mensagem do primeiro erro que tiver uma, nesta ordem: `error.message`, depois `messages[key]`.
   * Sem nenhuma, usa `messages.default` com os parâmetros do primeiro erro.
   */
  static resolveErrorMessage(
    errors: readonly KwNormalizedError[],
    messages: KwErrorMessages | null,
  ): string | null {
    for (const error of errors) {
      if (error.message) return error.message;
      if (messages && Object.hasOwn(messages, error.key)) {
        return KwErrorMessagesUtils.renderMessage(messages[error.key], error.params);
      }
    }

    if (errors.length && messages && Object.hasOwn(messages, 'default')) {
      return KwErrorMessagesUtils.renderMessage(messages['default'], errors[0].params);
    }

    return null;
  }

  private static renderMessage(message: KwErrorMessage, params: KwErrorParams): string {
    return typeof message === 'function' ? message(params) : message;
  }
}
