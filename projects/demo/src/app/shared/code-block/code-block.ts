import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { I18n } from '../../core/i18n/i18n';
import { CODE_BLOCK_I18N } from './code-block.i18n';

type CopyState = 'idle' | 'copied' | 'failed';

/**
 * Bloco de código da demo: barra com rótulo e botão de copiar, e o código num `<pre>` rolável.
 * O fundo é escuro nos dois temas. Conteúdo com `codeBlockStart` vai para o início da barra.
 *
 * O código vem por input (não por projeção), para não precisar escapar `{`, `}` e `@` no template.
 */
@Component({
  selector: 'app-code-block',
  templateUrl: './code-block.html',
  styleUrl: './code-block.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodeBlock {
  private static readonly RESET_MS = 1500;

  /** Código exibido e copiado. Espaços e quebras de linha das pontas são removidos. */
  readonly code = input.required<string>();
  /** Nome do arquivo ou da linguagem, na barra (ex.: `HTML`, `app.config.ts`). */
  readonly label = input<string>();
  /** Mostra `$ ` antes do código, como num terminal. O `$` não é copiado. */
  readonly prompt = input(false, { transform: booleanAttribute });

  protected readonly t = inject(I18n).pick(CODE_BLOCK_I18N);

  protected readonly trimmed = computed(() => this.code().trim());
  protected readonly regionLabel = computed(() => this.t().region(this.label() ?? this.t().code));
  protected readonly copyLabel = computed(() => {
    const label = this.label();
    return label ? this.t().copyLabel(label) : this.t().copyCode;
  });

  protected readonly state = signal<CopyState>('idle');
  protected readonly message = computed(() => {
    switch (this.state()) {
      case 'copied':
        return this.t().copiedMessage;
      case 'failed':
        return this.t().failedMessage;
      default:
        return '';
    }
  });

  private resetTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.resetTimer));
  }

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.trimmed());
      this.state.set('copied');
    } catch {
      this.state.set('failed');
    }

    clearTimeout(this.resetTimer);
    this.resetTimer = setTimeout(() => this.state.set('idle'), CodeBlock.RESET_MS);
  }
}
