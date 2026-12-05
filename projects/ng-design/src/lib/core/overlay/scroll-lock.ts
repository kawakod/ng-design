import { DOCUMENT, Injectable, inject } from '@angular/core';

/**
 * Trava a rolagem da página enquanto houver ao menos um modal aberto.
 *
 * O contador mora no injector raiz, então vale para a aplicação inteira: com dois modais abertos e
 * fechados fora de ordem, a página só volta a rolar quando o último libera a trava, e os valores
 * originais são restaurados uma vez só. A trava fica no `<html>`; se a página tinha barra de
 * rolagem, `scrollbar-gutter: stable` reserva o espaço dela para o conteúdo não pular.
 *
 * No servidor (sem `defaultView`), `acquire` e `release` não fazem nada.
 */
@Injectable({ providedIn: 'root' })
export class KwScrollLock {
  private readonly document = inject(DOCUMENT);

  private count = 0;
  private previousOverflow = '';
  private previousGutter = '';

  /** Soma uma trava. Na primeira, guarda os valores inline e trava a rolagem. */
  acquire(): void {
    const view = this.document.defaultView;
    if (!view) return;

    this.count++;
    if (this.count > 1) return;

    const root = this.document.documentElement;
    // Lido antes de travar: com `overflow: hidden`, a barra some e a comparação deixa de valer.
    const hasScrollbar = view.innerWidth > root.clientWidth;

    this.previousOverflow = root.style.getPropertyValue('overflow');
    this.previousGutter = root.style.getPropertyValue('scrollbar-gutter');

    root.style.setProperty('overflow', 'hidden');
    if (hasScrollbar) root.style.setProperty('scrollbar-gutter', 'stable');
  }

  /** Tira uma trava. Na última, restaura os valores inline. Sem trava ativa, não faz nada. */
  release(): void {
    if (!this.document.defaultView || this.count === 0) return;

    this.count--;
    if (this.count > 0) return;

    const root = this.document.documentElement;
    KwScrollLock.restore(root, 'overflow', this.previousOverflow);
    KwScrollLock.restore(root, 'scrollbar-gutter', this.previousGutter);
  }

  private static restore(element: HTMLElement, property: string, value: string): void {
    if (value) element.style.setProperty(property, value);
    else element.style.removeProperty(property);
  }
}
