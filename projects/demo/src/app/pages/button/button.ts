import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  KwButton,
  KwButtonSize,
  KwButtonVariant,
  KwColor,
  KwIcon,
  provideKwIcons,
} from '@kawakod/ng-design';
import { I18n } from '../../core/i18n/i18n';
import { CodeBlock } from '../../shared/code-block/code-block';
import { BUTTON_I18N } from './button.i18n';

@Component({
  selector: 'app-button-page',
  imports: [CodeBlock, KwButton, KwIcon],
  providers: [
    provideKwIcons({
      plus: '<path d="M12 5v14M5 12h14" />',
      'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6" />',
      search: '<circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />',
      trash: '<path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14" />',
    }),
  ],
  templateUrl: './button.html',
  styleUrl: './button.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonPage {
  protected readonly t = inject(I18n).pick(BUTTON_I18N);

  protected readonly usageTs = `import { KwButton } from '@kawakod/ng-design';

@Component({
  imports: [KwButton],
  template: \`<button kw-button color="primary" (click)="save()">Save</button>\`,
})
export class Toolbar {}`;

  protected readonly usageHtml = `<button kw-button color="primary">Save</button>
<button kw-button variant="outline" size="sm">Cancel</button>
<a kw-button variant="ghost" href="/docs">Docs</a>`;

  protected readonly colors: KwColor[] = [
    'primary',
    'secondary',
    'success',
    'warning',
    'danger',
    'info',
  ];
  protected readonly variants: KwButtonVariant[] = ['solid', 'outline', 'ghost'];
  protected readonly sizes: KwButtonSize[] = ['sm', 'md', 'lg'];

  protected readonly loadingDemo = signal(false);
  protected readonly disabledDemo = signal(true);

  protected toggleLoading(): void {
    this.loadingDemo.set(true);
    setTimeout(() => this.loadingDemo.set(false), 1500);
  }

  protected toggleDisabled(): void {
    this.disabledDemo.update((value) => !value);
  }
}
