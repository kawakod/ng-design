import {
  DestroyRef,
  Directive,
  ElementRef,
  Renderer2,
  afterRenderEffect,
  computed,
  inject,
  input,
  isDevMode,
  numberAttribute,
} from '@angular/core';

import { injectKwStyles } from '../../../core/styles/inject-styles';
import { KwColor } from '../../../core/theme/types/kw-color';
import { KwBadgeStyles } from './badge-styles';
import { KwBadgeValue, KwBadgeView } from './types/badge.types';

/**
 * Sobrepõe um ponto ou um contador ao canto superior direito do elemento host.
 *
 * O visual é um `span` `aria-hidden`. Com `kwBadgeLabel`, o texto vai para um `span` oculto
 * visualmente, que os leitores de tela anunciam. Os `span` são criados só no cliente, ao fim do
 * host, para não quebrar a hidratação (NG0500).
 *
 * Se o host tem `aria-label` ou `aria-labelledby`, o rótulo do badge não é lido: inclua a contagem
 * no `aria-label`. O badge não é live region; anunciar a mudança é do app. Não funciona em
 * elementos sem filhos (`<img>`, `<input>`) e `overflow: hidden` no host o corta.
 */
@Directive({
  selector: '[kwBadge]',
  host: {
    class: 'kw-badge-host',
  },
})
export class KwBadge {
  private static readonly HIDDEN_VIEW: KwBadgeView = { kind: 'hidden', text: '' };

  /** `true` mostra um ponto; número ou texto mostra um contador; `false`, `null` ou `0` oculta. */
  readonly kwBadge = input<KwBadgeValue>(null);

  /** Cor de intenção do badge. */
  readonly kwBadgeColor = input<KwColor>('danger');

  /** Maior valor exibido sem sufixo; acima dele aparece `99+` (ou o valor informado + `+`). */
  readonly kwBadgeMax = input(99, { transform: numberAttribute });

  /** Texto para leitor de tela, por exemplo "3 notificações não lidas". */
  readonly kwBadgeLabel = input<string>();

  private readonly renderer = inject(Renderer2);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private badge: HTMLElement | null = null;
  private srLabel: HTMLElement | null = null;
  private warnedLabelOverridden = false;

  private readonly view = computed(() => KwBadge.resolveView(this.kwBadge(), this.kwBadgeMax()));

  constructor() {
    injectKwStyles(KwBadgeStyles);

    // Só no cliente, depois da renderização: criar nós no construtor os poria antes do conteúdo
    // no HTML do servidor e quebraria a hidratação.
    afterRenderEffect({
      write: () => {
        const view = this.view();
        const color = this.kwBadgeColor();
        const label = this.kwBadgeLabel()?.trim() ?? '';
        const visible = view.kind !== 'hidden';
        const showLabel = visible && label !== '';

        const badge = this.badge ?? this.createParts().badge;
        const srLabel = this.srLabel as HTMLElement;

        this.renderer.setAttribute(
          badge,
          'class',
          `kw-badge kw-badge--${view.kind} kw-badge--${color}`,
        );
        this.renderer.setProperty(badge, 'textContent', view.kind === 'count' ? view.text : '');
        this.setHidden(badge, !visible);

        this.renderer.setProperty(srLabel, 'textContent', showLabel ? label : '');
        this.setHidden(srLabel, !showLabel);

        if (showLabel) this.warnIfLabelOverridden();
      },
    });

    inject(DestroyRef).onDestroy(() => {
      if (this.badge) this.renderer.removeChild(this.host, this.badge);
      if (this.srLabel) this.renderer.removeChild(this.host, this.srLabel);
    });
  }

  private createParts(): { badge: HTMLElement; srLabel: HTMLElement } {
    const badge: HTMLElement = this.renderer.createElement('span');
    this.renderer.setAttribute(badge, 'aria-hidden', 'true');
    const srLabel: HTMLElement = this.renderer.createElement('span');
    this.renderer.addClass(srLabel, 'kw-badge__sr-only');

    this.renderer.appendChild(this.host, badge);
    this.renderer.appendChild(this.host, srLabel);
    this.badge = badge;
    this.srLabel = srLabel;
    return { badge, srLabel };
  }

  private warnIfLabelOverridden(): void {
    if (!isDevMode() || this.warnedLabelOverridden) return;
    if (
      !this.host.getAttribute('aria-label')?.trim() &&
      !this.host.getAttribute('aria-labelledby')?.trim()
    ) {
      return;
    }

    this.warnedLabelOverridden = true;
    console.warn(
      '[KwBadge] O host tem aria-label ou aria-labelledby, que substitui o texto do badge. Inclua a contagem no aria-label do host.',
      this.host,
    );
  }

  private setHidden(element: HTMLElement, hidden: boolean): void {
    if (hidden) {
      this.renderer.setAttribute(element, 'hidden', '');
    } else {
      this.renderer.removeAttribute(element, 'hidden');
    }
  }

  /** Define o que o badge mostra a partir do valor informado. */
  private static resolveView(value: KwBadgeValue, max: number): KwBadgeView {
    if (value === true) return { kind: 'dot', text: '' };
    if (value === false || value === null) return KwBadge.HIDDEN_VIEW;

    const text = String(value).trim();
    if (text === '') return KwBadge.HIDDEN_VIEW;

    const numeric = Number(text);
    if (Number.isNaN(numeric)) return { kind: 'count', text };
    if (numeric <= 0) return KwBadge.HIDDEN_VIEW;

    return { kind: 'count', text: numeric > max ? `${max}+` : String(numeric) };
  }
}
