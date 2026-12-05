import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  contentChild,
  contentChildren,
  effect,
  forwardRef,
  inject,
  isDevMode,
} from '@angular/core';

import { KwIdGenerator } from '../../../core/utils/id-generator';
import { KwError } from './directives/error';
import { KwHint } from './directives/hint';
import { KW_ERROR_MESSAGES } from './types/error-messages.token';
import { KW_FIELD_CONTROL } from './types/field-control.token';
import { KwFormFieldContext, KW_FORM_FIELD } from './types/form-field.token';
import { KwErrorMessagesUtils } from './utils/error-messages.utils';

/**
 * Agrupa label (`[kw-label]`), controle (`kwFieldControl`, aplicado pelo `kw-input`), dicas
 * (`[kw-hint]`) e erros (`[kw-error]` ou a mensagem automática). Liga `for`/`id`,
 * `aria-describedby` e o obrigatório.
 */
@Component({
  selector: 'kw-form-field',
  templateUrl: './form-field.html',
  styleUrl: './form-field.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: KW_FORM_FIELD, useExisting: forwardRef(() => KwFormField) }],
  host: {
    class: 'kw-form-field',
    '[class.kw-form-field--invalid]': 'invalid()',
  },
})
export class KwFormField implements KwFormFieldContext {
  private readonly ids = inject(KwIdGenerator);

  readonly generatedInputId = this.ids.getId('kw-control');
  protected readonly autoErrorId = this.ids.getId('kw-error-auto');

  private readonly messages = inject(KW_ERROR_MESSAGES, { optional: true });
  private readonly control = contentChild(KW_FIELD_CONTROL, { descendants: true });
  private readonly hints = contentChildren(KwHint, { descendants: true });
  private readonly projectedErrors = contentChildren(KwError, { descendants: true });

  readonly invalid = computed(() => this.control()?.invalid() ?? false);
  readonly required = computed(() => this.control()?.required() ?? false);
  readonly inputId = computed(() => this.control()?.resolvedId() ?? null);

  protected readonly autoError = computed(() => {
    if (!this.invalid() || this.projectedErrors().length) return null;
    return KwErrorMessagesUtils.resolveErrorMessage(this.control()?.errors() ?? [], this.messages);
  });

  /** Hints sempre; erros projetados e o automático só com o campo inválido. */
  readonly describedBy = computed(() => {
    const ids = this.hints().map((hint) => hint.id);

    if (this.invalid()) {
      ids.push(...this.projectedErrors().map((error) => error.id));
      if (this.autoError()) ids.push(this.autoErrorId);
    }

    const present = ids.filter((id): id is string => !!id);
    return present.length ? present.join(' ') : null;
  });

  /** Inválido sem nenhuma mensagem: o erro fica só na cor. */
  private readonly missingMessage = computed(
    () => this.invalid() && !this.projectedErrors().length && !this.autoError(),
  );

  constructor() {
    if (isDevMode()) {
      effect(() => {
        if (!this.missingMessage()) return;
        console.warn(
          `[kw-form-field] O campo "${this.inputId() ?? this.generatedInputId}" está inválido sem ` +
            'mensagem de erro, e o erro aparece só pela cor. Use [kw-error], ' +
            'provideKwErrorMessages ou a opção `message` do validador.',
        );
      });
    }
  }
}
