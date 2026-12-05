import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  booleanAttribute,
  inject,
  input,
  isDevMode,
} from '@angular/core';

import { KwColor } from '../../../core/theme/types/kw-color';

/**
 * Opção em cartão: um `label` que envolve um `kw-radio` (ou `kw-checkbox`) e o conteúdo. Quando o
 * controle interno está marcado, o cartão ganha a cor de intenção e a borda de 2px. O foco do
 * controle aparece em volta do cartão.
 *
 * Com `hideControl`, o controle fica oculto na tela (continua acessível, focável e navegável por
 * setas) e o cartão vira um bloco centralizado, para grades de escolha visual (ícones, cores,
 * modelos). O nome acessível do controle passa a ser o texto do cartão.
 */
@Component({
  selector: 'label[kw-choice]',
  template: '<ng-content />',
  styleUrl: './choice.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-choice',
    '[class]': '`kw-choice--${color()}`',
    '[class.kw-choice--hide-control]': 'hideControl()',
  },
})
export class KwChoice {
  /** Cor de intenção usada no destaque quando o controle interno está marcado. */
  readonly color = input<KwColor>('primary');

  /** Esconde o controle interno na tela; a seleção aparece pelo destaque do cartão. */
  readonly hideControl = input(false, { transform: booleanAttribute });

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  private warnedMissingName = false;

  constructor() {
    // Com o controle oculto, o nome dele é o texto do cartão. Em dev, avisa uma vez por cartão
    // quando não há texto nem `aria-label`/`aria-labelledby` no input (cartão só com ícone).
    afterRenderEffect(() => {
      if (!isDevMode() || !this.hideControl() || this.warnedMissingName) return;
      if (this.hasAccessibleName()) return;

      this.warnedMissingName = true;
      console.warn(
        '[KwChoice] hideControl sem nome acessível. Inclua texto no cartão ou aria-label no input.',
        this.host,
      );
    });
  }

  private hasAccessibleName(): boolean {
    const control = this.host.querySelector('input');
    if (control?.getAttribute('aria-label')?.trim()) return true;
    if (control?.getAttribute('aria-labelledby')?.trim()) return true;
    return !!this.host.textContent?.trim();
  }
}
