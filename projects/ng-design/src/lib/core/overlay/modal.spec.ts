import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwModal } from './modal';
import { KwModalCloseAttempt } from './types/modal.types';

@Component({
  selector: 'kw-test-modal-host',
  imports: [KwModal],
  template: `
    <dialog
      kwModal
      tabindex="-1"
      [(open)]="open"
      [closeOnBackdrop]="closeOnBackdrop()"
      [closeOnEscape]="closeOnEscape()"
      (closed)="closedCount.update((n) => n + 1)"
      (closeBlocked)="blocked.push($event)"
    >
      <div inert><button class="inert">Inerte</button></div>
      <button class="hidden" hidden>Oculto</button>
      <button class="first">Primeiro</button>
      <input class="middle" aria-label="Nome" />
      @if (withAutofocus()) {
        <button class="auto" autofocus>Automático</button>
      }
      <button class="last">Último</button>
      <div class="popover" data-test-popover-open>
        <span class="in-popover">Item do popover</span>
      </div>
    </dialog>
  `,
})
class ModalHost {
  readonly open = signal(false);
  readonly closeOnBackdrop = signal(true);
  readonly closeOnEscape = signal(true);
  readonly withAutofocus = signal(false);
  readonly closedCount = signal(0);
  readonly blocked: KwModalCloseAttempt[] = [];
}

@Component({
  selector: 'kw-test-empty-modal-host',
  imports: [KwModal],
  template: `
    <dialog kwModal tabindex="-1" [(open)]="open">
      <p>Só texto, sem nada focável.</p>
    </dialog>
  `,
})
class EmptyModalHost {
  readonly open = signal(false);
}

describe('KwModal', () => {
  // O jsdom não tem showModal/close nem calcula caixas: o teste simula o <dialog> (o `close` é
  // disparado de forma síncrona), `getClientRects` (sem caixa só com `[hidden]`) e `:popover-open`
  // (casa com `[data-test-popover-open]`).
  const dialogProto = HTMLDialogElement.prototype as unknown as Record<string, unknown>;
  const elementProto = Element.prototype as unknown as Record<string, unknown>;
  const originalShowModal = dialogProto['showModal'];
  const originalClose = dialogProto['close'];
  const originalGetClientRects = Element.prototype.getClientRects;
  const originalClosest = Element.prototype.closest;

  beforeAll(() => {
    dialogProto['showModal'] = function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    dialogProto['close'] = function (this: HTMLDialogElement) {
      if (!this.hasAttribute('open')) return;
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
    elementProto['getClientRects'] = function (this: Element) {
      return originalClosest.call(this, '[hidden]') ? [] : [{}];
    };
    elementProto['closest'] = function (this: Element, selector: string) {
      return selector === ':popover-open'
        ? originalClosest.call(this, '[data-test-popover-open]')
        : originalClosest.call(this, selector);
    };
  });

  afterAll(() => {
    dialogProto['showModal'] = originalShowModal;
    dialogProto['close'] = originalClose;
    elementProto['getClientRects'] = originalGetClientRects;
    elementProto['closest'] = originalClosest;
  });

  const press = (el: Element, key: string, shiftKey = false): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true });
    el.dispatchEvent(event);
    return event;
  };

  const pointer = (el: Element, type: string, x: number, y: number, detail = 1): void => {
    el.dispatchEvent(
      new MouseEvent(type, { clientX: x, clientY: y, detail, bubbles: true, cancelable: true }),
    );
  };

  /** Painel de 100,100 a 500,400; o resto da tela é véu. */
  const mockPanelRect = (dialog: HTMLDialogElement): void => {
    dialog.getBoundingClientRect = () =>
      ({ left: 100, right: 500, top: 100, bottom: 400, width: 400, height: 300 }) as DOMRect;
  };

  describe('com focáveis', () => {
    let fixture: ComponentFixture<ModalHost>;
    let host: ModalHost;
    let dialog: HTMLDialogElement;
    let origin: HTMLButtonElement;

    const q = <T extends Element>(selector: string): T => dialog.querySelector<T>(selector)!;

    const openModal = async (): Promise<void> => {
      host.open.set(true);
      await fixture.whenStable();
    };

    beforeEach(async () => {
      origin = document.createElement('button');
      origin.textContent = 'Abrir';
      document.body.appendChild(origin);
      origin.focus();

      fixture = TestBed.createComponent(ModalHost);
      host = fixture.componentInstance;
      dialog = fixture.nativeElement.querySelector('dialog');
      mockPanelRect(dialog);
      await fixture.whenStable();
    });

    afterEach(() => origin.remove());

    it('sai fechado e, com open=true, abre e foca o primeiro focável disponível', async () => {
      expect(dialog.open).toBe(false);

      await openModal();

      expect(dialog.open).toBe(true);
      expect(document.activeElement).toBe(q('.first'));
    });

    it('ignora focáveis dentro de [inert] e sem caixa', async () => {
      await openModal();

      expect(document.activeElement).not.toBe(q('.inert'));
      expect(document.activeElement).not.toBe(q('.hidden'));

      q<HTMLElement>('.first').focus();
      press(q('.first'), 'Tab', true);
      expect(document.activeElement).toBe(q('.last'));
    });

    it('com [autofocus] num elemento posterior, foca esse elemento', async () => {
      host.withAutofocus.set(true);
      await fixture.whenStable();

      await openModal();

      expect(document.activeElement).toBe(q('.auto'));
    });

    it('Tab no último vai ao primeiro e Shift+Tab no primeiro vai ao último', async () => {
      await openModal();

      q<HTMLElement>('.last').focus();
      const forward = press(q('.last'), 'Tab');
      expect(forward.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(q('.first'));

      const backward = press(q('.first'), 'Tab', true);
      expect(backward.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(q('.last'));
    });

    it('Tab no meio segue o fluxo nativo', async () => {
      await openModal();

      q<HTMLElement>('.middle').focus();
      const event = press(q('.middle'), 'Tab');

      expect(event.defaultPrevented).toBe(false);
    });

    it('Tab com o foco no próprio painel leva ao primeiro focável', async () => {
      await openModal();

      dialog.focus();
      press(dialog, 'Tab');

      expect(document.activeElement).toBe(q('.first'));
    });

    it('cancel com closeOnEscape=true fecha, emite closed uma vez e devolve o foco', async () => {
      await openModal();
      expect(document.documentElement.style.overflow).toBe('hidden');

      const cancel = new Event('cancel', { cancelable: true });
      dialog.dispatchEvent(cancel);
      await fixture.whenStable();

      expect(cancel.defaultPrevented).toBe(true);
      expect(dialog.open).toBe(false);
      expect(host.open()).toBe(false);
      expect(host.closedCount()).toBe(1);
      expect(document.activeElement).toBe(origin);
      expect(document.documentElement.style.overflow).toBe('');
    });

    it('Escape com closeOnEscape=false é barrado no keydown e emite closeBlocked', async () => {
      host.closeOnEscape.set(false);
      await openModal();

      const event = press(q('.middle'), 'Escape');
      const cancel = new Event('cancel', { cancelable: true });
      dialog.dispatchEvent(cancel);
      await fixture.whenStable();

      expect(event.defaultPrevented).toBe(true);
      expect(cancel.defaultPrevented).toBe(true);
      expect(host.blocked).toEqual(['escape']);
      expect(dialog.open).toBe(true);
      expect(host.open()).toBe(true);
      expect(host.closedCount()).toBe(0);
    });

    it('Escape vindo de um popover aberto passa direto', async () => {
      host.closeOnEscape.set(false);
      await openModal();

      const event = press(q('.in-popover'), 'Escape');

      expect(event.defaultPrevented).toBe(false);
      expect(host.blocked).toEqual([]);
    });

    it('Escape com closeOnEscape=true não é tocado no keydown', async () => {
      await openModal();

      const event = press(q('.middle'), 'Escape');

      expect(event.defaultPrevented).toBe(false);
      expect(host.blocked).toEqual([]);
    });

    it('pointerdown e click fora do painel fecham', async () => {
      await openModal();

      pointer(dialog, 'pointerdown', 20, 20);
      pointer(dialog, 'click', 20, 20);
      await fixture.whenStable();

      expect(dialog.open).toBe(false);
      expect(host.open()).toBe(false);
      expect(host.closedCount()).toBe(1);
    });

    it('pointerdown dentro e click fora não fecham (seleção arrastada para fora)', async () => {
      await openModal();

      pointer(dialog, 'pointerdown', 200, 200);
      pointer(dialog, 'click', 20, 20);
      await fixture.whenStable();

      expect(dialog.open).toBe(true);
      expect(host.closedCount()).toBe(0);
    });

    it('clique na área vazia do painel não fecha', async () => {
      await openModal();

      pointer(dialog, 'pointerdown', 200, 200);
      pointer(dialog, 'click', 200, 200);
      await fixture.whenStable();

      expect(dialog.open).toBe(true);
    });

    it('clique gerado pelo teclado (detail 0) não conta como clique no véu', async () => {
      await openModal();

      pointer(dialog, 'pointerdown', 20, 20);
      pointer(dialog, 'click', 20, 20, 0);
      await fixture.whenStable();

      expect(dialog.open).toBe(true);
    });

    it('com closeOnBackdrop=false, o clique no véu emite closeBlocked e mantém aberto', async () => {
      host.closeOnBackdrop.set(false);
      await openModal();

      pointer(dialog, 'pointerdown', 20, 20);
      pointer(dialog, 'click', 20, 20);
      await fixture.whenStable();

      expect(host.blocked).toEqual(['backdrop']);
      expect(dialog.open).toBe(true);
      expect(host.closedCount()).toBe(0);
    });

    it('open.set(false) vindo do consumidor fecha e emite closed', async () => {
      await openModal();

      host.open.set(false);
      await fixture.whenStable();

      expect(dialog.open).toBe(false);
      expect(host.closedCount()).toBe(1);
      expect(document.activeElement).toBe(origin);
    });

    it('não devolve o foco se ele já foi para outro lugar fora do painel', async () => {
      const other = document.createElement('button');
      document.body.appendChild(other);
      await openModal();

      other.focus();
      host.open.set(false);
      await fixture.whenStable();

      expect(document.activeElement).toBe(other);
      other.remove();
    });

    it('destruir aberto libera a trava e devolve o foco, sem emitir closed', async () => {
      await openModal();
      expect(document.documentElement.style.overflow).toBe('hidden');

      fixture.destroy();

      expect(document.documentElement.style.overflow).toBe('');
      expect(document.activeElement).toBe(origin);
      expect(host.closedCount()).toBe(0);
    });
  });

  describe('sem focáveis', () => {
    it('foca o próprio <dialog> e mantém o foco nele com Tab', async () => {
      const fixture = TestBed.createComponent(EmptyModalHost);
      const dialog: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
      fixture.componentInstance.open.set(true);
      await fixture.whenStable();

      expect(document.activeElement).toBe(dialog);

      const event = press(dialog, 'Tab');
      expect(event.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(dialog);
    });
  });

  describe('dois modais', () => {
    it('a trava de rolagem só sai quando o último fecha, em qualquer ordem', async () => {
      const first = TestBed.createComponent(EmptyModalHost);
      const second = TestBed.createComponent(EmptyModalHost);
      first.componentInstance.open.set(true);
      second.componentInstance.open.set(true);
      await first.whenStable();
      await second.whenStable();

      first.componentInstance.open.set(false);
      await first.whenStable();
      expect(document.documentElement.style.overflow).toBe('hidden');

      second.componentInstance.open.set(false);
      await second.whenStable();
      expect(document.documentElement.style.overflow).toBe('');
    });
  });
});
