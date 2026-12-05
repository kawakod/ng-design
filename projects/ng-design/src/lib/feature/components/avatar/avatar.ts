import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  input,
  signal,
  viewChild,
} from '@angular/core';

import { KwAvatarSize } from './types/avatar.types';

/**
 * Avatar circular com foto ou iniciais. Com `src`, mostra a imagem; se ela falhar, volta às iniciais.
 * `name` é obrigatório, porque é o texto alternativo da foto e o rótulo das iniciais. Com
 * `decorative` (por exemplo ao lado do nome escrito), sai da árvore de acessibilidade.
 *
 * Sem `initials`, usa a primeira letra da primeira e da última palavra de `name`. Tokens opcionais:
 * `--kw-avatar-background`, `--kw-avatar-color` (mantenha 4,5:1), `--kw-avatar-border` e
 * `--kw-avatar-font`. Não é interativo: dentro de um botão, o foco é do botão.
 */
@Component({
  selector: 'kw-avatar',
  templateUrl: './avatar.html',
  styleUrl: './avatar.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'kw-avatar',
    '[class]': 'sizeClass()',
  },
})
export class KwAvatar {
  readonly src = input<string | null>();
  readonly name = input.required<string>();
  readonly initials = input<string>();
  readonly size = input<KwAvatarSize>('md');
  /** Tira o avatar da árvore de acessibilidade: `alt=""` na foto e iniciais com `aria-hidden`. */
  readonly decorative = input(false, { transform: booleanAttribute });

  /** Fonte que falhou ao carregar. Ao trocar `src`, a nova tentativa acontece sozinha. */
  private readonly failedSrc = signal<string | null>(null);
  private readonly image = viewChild<ElementRef<HTMLImageElement>>('image');

  protected readonly sizeClass = computed(() => `kw-avatar--${this.size()}`);

  protected readonly showImage = computed(() => {
    const src = this.src();
    return !!src && src !== this.failedSrc();
  });

  protected readonly resolvedInitials = computed(() => {
    const initials = this.initials()?.trim();
    if (initials) return initials;

    const words = this.name().trim().split(/\s+/).filter(Boolean);
    const first = words[0];
    const last = words[words.length - 1];
    if (!first || !last) return '';

    const letters = words.length === 1 ? [first] : [first, last];
    return letters
      .map((word) => [...word][0])
      .join('')
      .toUpperCase();
  });

  constructor() {
    // No SSR, a imagem pode falhar antes de o Angular ligar o `(error)`, e o evento se perde.
    afterNextRender({
      read: () => {
        const img = this.image()?.nativeElement;
        if (img && img.complete && img.naturalWidth === 0) this.onImageError();
      },
    });
  }

  protected onImageError(): void {
    this.failedSrc.set(this.src() ?? null);
  }
}
