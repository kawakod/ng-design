import {
  ChangeDetectionStrategy,
  Component,
  HostAttributeToken,
  ViewEncapsulation,
  computed,
  contentChild,
  contentChildren,
  effect,
  forwardRef,
  inject,
  input,
  isDevMode,
} from '@angular/core';

import { KwIdGenerator } from '../../../core/utils/id-generator';
import { KwError } from '../form-field/directives/error';
import { KwHint } from '../form-field/directives/hint';
import { KW_ERROR_MESSAGES } from '../form-field/types/error-messages.token';
import { KwNormalizedError } from '../form-field/types/error-messages.types';
import { KW_FIELD_GROUP } from '../form-field/types/field-group.token';
import { KwControlState } from '../form-field/utils/control-state';
import { KwErrorMessagesUtils } from '../form-field/utils/error-messages.utils';
import { KwRadio } from '../radio/radio';
import { KwLegend } from './directives/legend';
import { KW_CHOICE_GROUP, KwChoiceGroupContext } from './types/choice-group.token';

/**
 * Grupo de opções: faz para um grupo de radios (com ou sem `kw-choice`) o que o `<kw-form-field>`
 * faz para um campo. Liga a legenda (`legend[kw-legend]`, com asterisco), as dicas (`[kw-hint]`) e
 * o erro (`[kw-error]` ou a mensagem automática do `provideKwErrorMessages`) ao `fieldset`, com
 * `role="radiogroup"`, `aria-required`, `aria-invalid` e `aria-describedby` no grupo.
 *
 * O estado vem dos `KwRadio` projetados. Para checkboxes, o grupo dá legenda, dicas e o erro
 * forçado por `valid` (a regra "ao menos um" é do app).
 *
 * Não provê `KW_FORM_FIELD`: os controles com `KwFieldControl` dentro do grupo (um `kw-checkbox`,
 * um `kw-input` de "Outro") não herdam id nem descrição do grupo. Host controla `role`,
 * `aria-labelledby`, `aria-required`, `aria-invalid` e `aria-describedby`; os valores estáticos de
 * `aria-labelledby` e `aria-describedby` do consumidor são respeitados, os dinâmicos perdem.
 */
@Component({
  selector: 'fieldset[kw-choice-group]',
  templateUrl: './choice-group.html',
  styleUrl: './choice-group.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: KW_FIELD_GROUP, useExisting: forwardRef(() => KwChoiceGroup) },
    { provide: KW_CHOICE_GROUP, useExisting: forwardRef(() => KwChoiceGroup) },
  ],
  host: {
    class: 'kw-choice-group',
    '[class.kw-choice-group--invalid]': 'invalid()',
    '[attr.role]': 'hasRadios() ? "radiogroup" : null',
    '[attr.aria-labelledby]': 'labelledBy()',
    // `aria-required` só é permitido com o papel `radiogroup`, não no `group` padrão do fieldset.
    '[attr.aria-required]': 'hasRadios() && required() ? "true" : null',
    '[attr.aria-invalid]': 'invalid() ? "true" : null',
    '[attr.aria-describedby]': 'describedBy()',
  },
})
export class KwChoiceGroup implements KwChoiceGroupContext {
  /** Força o estado de validação. `false` mostra o erro, `true` força o estado válido. */
  readonly valid = input<boolean | undefined, unknown>(undefined, {
    transform: KwControlState.optionalBoolean,
  });

  private readonly ids = inject(KwIdGenerator);

  readonly legendId = this.ids.getId('kw-legend');
  protected readonly autoErrorId = this.ids.getId('kw-error-auto');

  private readonly messages = inject(KW_ERROR_MESSAGES, { optional: true });

  private readonly initialDescribedBy = inject(new HostAttributeToken('aria-describedby'), {
    optional: true,
  });
  private readonly initialLabelledBy = inject(new HostAttributeToken('aria-labelledby'), {
    optional: true,
  });
  private readonly initialLabel = inject(new HostAttributeToken('aria-label'), { optional: true });

  private readonly radios = contentChildren(KwRadio, { descendants: true });
  private readonly legend = contentChild(KwLegend);
  private readonly hints = contentChildren(KwHint, { descendants: true });
  private readonly projectedErrors = contentChildren(KwError, { descendants: true });

  protected readonly hasRadios = computed(() => this.radios().length > 0);

  readonly invalid = computed(() => {
    const valid = this.valid();
    if (valid !== undefined) return !valid;
    return this.radios().some((radio) => radio.invalid());
  });

  readonly required = computed(() => this.radios().some((radio) => radio.required()));

  /** Erros do primeiro radio inválido. */
  private readonly errors = computed<readonly KwNormalizedError[]>(
    () =>
      this.radios()
        .find((radio) => radio.invalid())
        ?.errors() ?? [],
  );

  protected readonly autoError = computed(() => {
    if (!this.invalid() || this.projectedErrors().length) return null;
    return KwErrorMessagesUtils.resolveErrorMessage(this.errors(), this.messages);
  });

  /** O `aria-labelledby` estático do consumidor; sem ele, o legend (a menos que haja `aria-label`). */
  protected readonly labelledBy = computed(() => {
    if (this.initialLabelledBy) return this.initialLabelledBy;
    if (this.initialLabel) return null;
    return this.legend()?.id ?? null;
  });

  /** Estático do consumidor, hints sempre; erros projetados e o automático só com o grupo inválido. */
  protected readonly describedBy = computed(() => {
    const ids = [this.initialDescribedBy, ...this.hints().map((hint) => hint.id)];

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
          `[kw-choice-group] O grupo "${this.legend()?.id ?? this.legendId}" está inválido sem ` +
            'mensagem de erro, e o erro aparece só pela cor. Use [kw-error], ' +
            'provideKwErrorMessages ou a opção `message` do validador.',
        );
      });
    }
  }
}
