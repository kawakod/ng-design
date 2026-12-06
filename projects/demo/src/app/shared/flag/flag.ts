import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Lang } from '../../core/i18n/translations';

/**
 * Bandeira do idioma em SVG (EUA para `en`, Brasil para `pt-BR`). Decorativa: o nome do idioma
 * vem do texto ao lado ou do `aria-label` do botão. SVG em vez de emoji, que não aparece no Windows.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-flag',
  host: { 'aria-hidden': 'true' },
  template: `
    @switch (lang()) {
      @case ('en') {
        <svg viewBox="0 0 19 10" preserveAspectRatio="none">
          <rect width="19" height="10" fill="#ffffff" />
          <path
            fill="#b22234"
            d="M0 0h19v.77H0zM0 1.54h19v.77H0zM0 3.08h19v.77H0zM0 4.62h19v.77H0zM0 6.15h19v.77H0zM0 7.69h19v.77H0zM0 9.23h19V10H0z"
          />
          <rect width="7.6" height="5.38" fill="#3c3b6e" />
        </svg>
      }
      @case ('pt-BR') {
        <svg viewBox="0 0 20 14" preserveAspectRatio="none">
          <rect width="20" height="14" fill="#009c3b" />
          <path fill="#ffdf00" d="M10 1.6 18.2 7 10 12.4 1.8 7z" />
          <circle cx="10" cy="7" r="3.4" fill="#002776" />
          <path fill="none" stroke="#ffffff" stroke-width="0.7" d="M6.7 6.2a8 8 0 0 1 6.6 1.9" />
        </svg>
      }
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-shrink: 0;
      width: 20px;
      height: 14px;
      overflow: hidden;
      border-radius: 2px;
      box-shadow: 0 0 0 1px rgb(0 0 0 / 0.15);
    }

    svg {
      display: block;
      width: 100%;
      height: 100%;
    }
  `,
})
export class Flag {
  readonly lang = input.required<Lang>();
}
