import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwDialog } from './dialog';
import { KwDialogActions } from './dialog-actions';
import { KwDialogTitle } from './dialog-title';
import { KwDialogSize } from './types/dialog.types';
import { KwModalCloseAttempt } from '../../../core/overlay/types/modal.types';

@Component({
  selector: 'kw-test-dialog-host',
  imports: [KwDialog, KwDialogActions, KwDialogTitle],
  template: `
    <kw-dialog
      class="consumer"
      [label]="label()"
      [(open)]="open"
      [closeOnBackdrop]="closeOnBackdrop()"
      [closeOnEscape]="closeOnEscape()"
      [closeButton]="closeButton()"
      [closeLabel]="closeLabel()"
      [size]="size()"
      (closed)="closedCount.update((n) => n + 1)"
      (closeBlocked)="blocked.push($event)"
    >
      @if (withTitle()) {
        <h2 kw-dialog-title>Renomear projeto</h2>
      }
      <input aria-label="Novo nome" />
      <div kw-dialog-actions>
        <button class="save">Salvar</button>
      </div>
    </kw-dialog>
  `,
})
class DialogHost {
  readonly open = signal(false);
  readonly label = signal<string | undefined>(undefined);
  readonly withTitle = signal(true);
  readonly closeOnBackdrop = signal(true);
  readonly closeOnEscape = signal(true);
  readonly closeButton = signal(false);
  readonly closeLabel = signal('Fechar');
  readonly size = signal<KwDialogSize>('md');
  readonly closedCount = signal(0);
  readonly blocked: KwModalCloseAttempt[] = [];
}

@Component({
  selector: 'kw-test-dialog-static-id-host',
  imports: [KwDialog, KwDialogTitle],
  template: `
    <kw-dialog label="Ignorado" [(open)]="open">
      <h2 kw-dialog-title id="meu-titulo">Excluir arquivo?</h2>
    </kw-dialog>
  `,
})
class StaticIdHost {
  readonly open = signal(false);
}

describe('KwDialog', () => {
  // O jsdom não tem showModal/close nem calcula caixas: simulados como em `modal.spec.ts`.
  const dialogProto = HTMLDialogElement.prototype as unknown as Record<string, unknown>;
  const elementProto = Element.prototype as unknown as Record<string, unknown>;
  const originalShowModal = dialogProto['showModal'];
  const originalClose = dialogProto['close'];
  const originalGetClientRects = Element.prototype.getClientRects;

  beforeAll(() => {
    dialogProto['showModal'] = function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    dialogProto['close'] = function (this: HTMLDialogElement) {
      if (!this.hasAttribute('open')) return;
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
    elementProto['getClientRects'] = () => [{}];
  });

  afterAll(() => {
    dialogProto['showModal'] = originalShowModal;
    dialogProto['close'] = originalClose;
    elementProto['getClientRects'] = originalGetClientRects;
  });

  let fixture: ComponentFixture<DialogHost>;
  let host: DialogHost;
  let el: HTMLElement;
  let panel: HTMLDialogElement;

  const openDialog = async (): Promise<void> => {
    host.open.set(true);
    await fixture.whenStable();
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(DialogHost);
    host = fixture.componentInstance;
    el = fixture.nativeElement.querySelector('kw-dialog');
    panel = el.querySelector('dialog')!;
    panel.getBoundingClientRect = () =>
      ({ left: 100, right: 500, top: 100, bottom: 400, width: 400, height: 300 }) as DOMRect;
    await fixture.whenStable();
  });

  it('[(open)] abre e fecha, e closed sai uma vez por fechamento', async () => {
    await openDialog();
    expect(panel.open).toBe(true);

    host.open.set(false);
    await fixture.whenStable();
    expect(panel.open).toBe(false);
    expect(host.closedCount()).toBe(1);

    await openDialog();
    panel.dispatchEvent(new Event('cancel', { cancelable: true }));
    await fixture.whenStable();
    expect(host.open()).toBe(false);
    expect(host.closedCount()).toBe(2);
  });

  it('o <dialog> não repete role e tem aria-modal="true"', () => {
    expect(panel.hasAttribute('role')).toBe(false);
    expect(panel.getAttribute('aria-modal')).toBe('true');
  });

  it('com [kw-dialog-title], aria-labelledby aponta para o título e aria-label sai', async () => {
    host.label.set('Rótulo');
    await fixture.whenStable();

    const title = el.querySelector('h2')!;
    expect(title.id).toMatch(/^kw-dialog-title-\d+$/);
    expect(title.classList).toContain('kw-dialog__title');
    expect(panel.getAttribute('aria-labelledby')).toBe(title.id);
    expect(panel.hasAttribute('aria-label')).toBe(false);
  });

  it('size troca a classe do modelo de largura sem tirar a do consumidor', async () => {
    expect(el.classList).toContain('kw-dialog--md');

    host.size.set('lg');
    await fixture.whenStable();

    expect(el.classList).toContain('kw-dialog--lg');
    expect(el.classList).not.toContain('kw-dialog--md');
    expect(el.classList).toContain('consumer');
  });

  it('[kw-dialog-actions] recebe a classe do rodapé', () => {
    expect(el.querySelector('[kw-dialog-actions]')!.classList).toContain('kw-dialog__actions');
  });

  it('mantém o id estático do título', async () => {
    const staticFixture = TestBed.createComponent(StaticIdHost);
    await staticFixture.whenStable();

    const staticPanel: HTMLDialogElement = staticFixture.nativeElement.querySelector('dialog');
    expect(staticFixture.nativeElement.querySelector('h2').id).toBe('meu-titulo');
    expect(staticPanel.getAttribute('aria-labelledby')).toBe('meu-titulo');
    expect(staticPanel.hasAttribute('aria-label')).toBe(false);
  });

  it('só com label, aplica aria-label', async () => {
    host.withTitle.set(false);
    host.label.set('Renomear projeto');
    await fixture.whenStable();

    expect(panel.getAttribute('aria-label')).toBe('Renomear projeto');
    expect(panel.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('sem título nem label, avisa uma vez em dev ao abrir', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    host.withTitle.set(false);
    await fixture.whenStable();

    await openDialog();
    host.open.set(false);
    await fixture.whenStable();
    await openDialog();

    const calls = warn.mock.calls.filter((args) => String(args[0]).startsWith('[KwDialog]'));
    expect(calls.length).toBe(1);
    warn.mockRestore();
  });

  it('com título, não avisa', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    await openDialog();

    expect(warn.mock.calls.some((args) => String(args[0]).startsWith('[KwDialog]'))).toBe(false);
    warn.mockRestore();
  });

  it('closeOnEscape=false repassa closeBlocked("escape") e mantém aberto', async () => {
    host.closeOnEscape.set(false);
    await openDialog();

    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    el.querySelector('input')!.dispatchEvent(event);
    await fixture.whenStable();

    expect(event.defaultPrevented).toBe(true);
    expect(host.blocked).toEqual(['escape']);
    expect(panel.open).toBe(true);
  });

  it('closeOnBackdrop=false repassa closeBlocked("backdrop") e mantém aberto', async () => {
    host.closeOnBackdrop.set(false);
    await openDialog();

    const init = { clientX: 10, clientY: 10, detail: 1, bubbles: true };
    panel.dispatchEvent(new MouseEvent('pointerdown', init));
    panel.dispatchEvent(new MouseEvent('click', init));
    await fixture.whenStable();

    expect(host.blocked).toEqual(['backdrop']);
    expect(panel.open).toBe(true);
  });

  it('sem closeButton, não há botão de fechar', async () => {
    await openDialog();

    expect(el.querySelector('.kw-dialog__close')).toBeNull();
    expect(el.classList).not.toContain('kw-dialog--closable');
  });

  it('closeButton desenha o X com aria-label de closeLabel, que fecha mesmo com bloqueios', async () => {
    host.closeButton.set(true);
    host.closeLabel.set('Fechar diálogo');
    host.closeOnBackdrop.set(false);
    host.closeOnEscape.set(false);
    await openDialog();

    const close = el.querySelector<HTMLButtonElement>('.kw-dialog__close')!;
    expect(close.getAttribute('aria-label')).toBe('Fechar diálogo');
    expect(close.getAttribute('type')).toBe('button');
    expect(close.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    // Primeiro no DOM: sem autofocus, recebe o foco inicial.
    expect(document.activeElement).toBe(close);

    close.click();
    await fixture.whenStable();

    expect(panel.open).toBe(false);
    expect(host.open()).toBe(false);
    expect(host.closedCount()).toBe(1);
  });

  it('a classe do consumidor convive com kw-dialog e kw-dialog--closable', async () => {
    host.closeButton.set(true);
    await fixture.whenStable();

    expect(el.classList).toContain('consumer');
    expect(el.classList).toContain('kw-dialog');
    expect(el.classList).toContain('kw-dialog--closable');

    host.closeButton.set(false);
    await fixture.whenStable();

    expect(el.classList).toContain('consumer');
    expect(el.classList).toContain('kw-dialog');
    expect(el.classList).not.toContain('kw-dialog--closable');
  });
});
