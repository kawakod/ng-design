import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
} from '@angular/core';

import { KwColor } from '../../../core/theme/types/kw-color';
import { KwAlertLive } from './types/alert.types';

/**
 * Mensagem de feedback por intenção. Sem `live`, `danger` e `warning` são anunciados de forma
 * assertiva (`role="alert"`); as demais, de forma educada (`role="status"`). `live="off"` tira o
 * `role` (alert estático). O `role` do host é controlado pelo componente: use `live`, não `role`.
 *
 * A cor não é o único sinal: a intenção precisa estar no texto ou no título. Para mensagem polite
 * inserida por `@if`, o leitor de tela pode não anunciar; mantenha o alert no DOM e troque o texto,
 * ou use `live="assertive"`.
 *
 * Slots: `[kw-alert-icon]`, `[kw-alert-title]`, conteúdo e `[kw-alert-action]` (ação do consumidor,
 * como um botão de fechar). Token opcional: `--kw-alert-icon-size` (padrão 1.25em).
 */
@Component({
  selector: 'kw-alert',
  templateUrl: './alert.html',
  styleUrl: './alert.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-alert',
    '[class]': 'colorClass()',
    '[attr.role]': 'role()',
  },
})
export class KwAlert {
  readonly color = input<KwColor>('info');
  /** Sem valor, o padrão vem da cor: assertive em `danger`/`warning`, polite nas demais. */
  readonly live = input<KwAlertLive>();

  protected readonly colorClass = computed(() => `kw-alert--${this.color()}`);

  protected readonly role = computed<string | null>(() => {
    const color = this.color();
    const live =
      this.live() ?? (color === 'danger' || color === 'warning' ? 'assertive' : 'polite');

    if (live === 'off') return null;
    return live === 'assertive' ? 'alert' : 'status';
  });
}
