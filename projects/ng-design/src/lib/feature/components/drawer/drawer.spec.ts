import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwDrawer } from './drawer';
import { KwDrawerTitle } from './drawer-title';
import { KwDrawerCloseAttempt, KwDrawerPosition } from './types/drawer.types';

@Component({
  selector: 'kw-test-drawer-host',
  imports: [KwDrawer, KwDrawerTitle],
  template: `
    <kw-drawer
      class="consumer"
      [position]="position()"
      [label]="label()"
      [(open)]="open"
      [closeOnBackdrop]="closeOnBackdrop()"
      [closeOnEscape]="closeOnEscape()"
      [closeButton]="closeButton()"
      closeLabel="Fechar gaveta"
      (closed)="closedCount.update((n) => n + 1)"
      (closeBlocked)="blocked.push($event)"
    >
      @if (withTitle()) {
        <h2 kw-drawer-title>Navegação</h2>
      }
      <a class="first" href="#inicio">Início</a>
      <a href="#empresas">Empresas</a>
      <a class="last" href="#relatorios">Relatórios</a>
    </kw-drawer>
  `,
})
class DrawerHost {
  readonly open = signal(false);
  readonly position = signal<KwDrawerPosition>('start');
  readonly label = signal<string | undefined>(undefined);
  readonly withTitle = signal(true);
  readonly closeOnBackdrop = signal(true);
  readonly closeOnEscape = signal(true);
  readonly closeButton = signal(false);
  readonly closedCount = signal(0);
  readonly blocked: KwDrawerCloseAttempt[] = [];
}

describe('KwDrawer', () => {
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

  let fixture: ComponentFixture<DrawerHost>;
  let host: DrawerHost;
  let el: HTMLElement;
  let panel: HTMLDialogElement;

  const openDrawer = async (): Promise<void> => {
    host.open.set(true);
    await fixture.whenStable();
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(DrawerHost);
    host = fixture.componentInstance;
    el = fixture.nativeElement.querySelector('kw-drawer');
    panel = el.querySelector('dialog')!;
    panel.getBoundingClientRect = () =>
      ({ left: 0, right: 280, top: 0, bottom: 800, width: 280, height: 800 }) as DOMRect;
    await fixture.whenStable();
  });

  it('[(open)] abre e fecha, e closed sai uma vez', async () => {
    await openDrawer();
    expect(panel.open).toBe(true);

    host.open.set(false);
    await fixture.whenStable();

    expect(panel.open).toBe(false);
    expect(host.closedCount()).toBe(1);
  });

  it('o host tem kw-drawer e a classe da posição, sem perder a do consumidor', async () => {
    expect(el.classList).toContain('kw-drawer');
    expect(el.classList).toContain('kw-drawer--start');
    expect(el.classList).toContain('consumer');

    host.position.set('end');
    await fixture.whenStable();

    expect(el.classList).toContain('kw-drawer');
    expect(el.classList).toContain('kw-drawer--end');
    expect(el.classList).not.toContain('kw-drawer--start');
    expect(el.classList).toContain('consumer');
  });

  it('a posição fica só no host: o painel não repete a classe', async () => {
    host.position.set('end');
    await fixture.whenStable();

    expect(panel.className).toBe('kw-drawer__panel');
  });

  it('tem aria-modal="true" e o nome vem de [kw-drawer-title]', async () => {
    host.label.set('Ignorado');
    await fixture.whenStable();

    const title = el.querySelector('h2')!;
    expect(panel.getAttribute('aria-modal')).toBe('true');
    expect(title.id).toMatch(/^kw-drawer-title-\d+$/);
    expect(title.classList).toContain('kw-drawer__title');
    expect(panel.getAttribute('aria-labelledby')).toBe(title.id);
    expect(panel.hasAttribute('aria-label')).toBe(false);
  });

  it('sem título, o nome vem de label', async () => {
    host.withTitle.set(false);
    host.label.set('Navegação');
    await fixture.whenStable();

    expect(panel.getAttribute('aria-label')).toBe('Navegação');
    expect(panel.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('sem título nem label, avisa uma vez em dev ao abrir', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    host.withTitle.set(false);
    await fixture.whenStable();

    await openDrawer();
    host.open.set(false);
    await fixture.whenStable();
    await openDrawer();

    const calls = warn.mock.calls.filter((args) => String(args[0]).startsWith('[KwDrawer]'));
    expect(calls.length).toBe(1);
    warn.mockRestore();
  });

  it('Tab no último focável volta ao primeiro', async () => {
    await openDrawer();
    const first = el.querySelector<HTMLElement>('.first')!;
    const last = el.querySelector<HTMLElement>('.last')!;
    expect(document.activeElement).toBe(first);

    last.focus();
    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    last.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(first);
  });

  it('closeOnEscape=false emite closeBlocked("escape") e mantém aberto', async () => {
    host.closeOnEscape.set(false);
    await openDrawer();

    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    el.querySelector('.first')!.dispatchEvent(event);
    await fixture.whenStable();

    expect(event.defaultPrevented).toBe(true);
    expect(host.blocked).toEqual(['escape']);
    expect(panel.open).toBe(true);
  });

  it('closeOnBackdrop=false emite closeBlocked("backdrop") e mantém aberto', async () => {
    host.closeOnBackdrop.set(false);
    await openDrawer();

    const init = { clientX: 600, clientY: 300, detail: 1, bubbles: true };
    panel.dispatchEvent(new MouseEvent('pointerdown', init));
    panel.dispatchEvent(new MouseEvent('click', init));
    await fixture.whenStable();

    expect(host.blocked).toEqual(['backdrop']);
    expect(panel.open).toBe(true);
  });

  it('clique no véu fecha com as opções padrão', async () => {
    await openDrawer();

    const init = { clientX: 600, clientY: 300, detail: 1, bubbles: true };
    panel.dispatchEvent(new MouseEvent('pointerdown', init));
    panel.dispatchEvent(new MouseEvent('click', init));
    await fixture.whenStable();

    expect(panel.open).toBe(false);
    expect(host.closedCount()).toBe(1);
  });

  it('closeButton desenha o X, com o nome de closeLabel, que fecha', async () => {
    expect(el.querySelector('.kw-drawer__close')).toBeNull();

    host.closeButton.set(true);
    host.closeOnEscape.set(false);
    host.closeOnBackdrop.set(false);
    await openDrawer();

    const close = el.querySelector<HTMLButtonElement>('.kw-drawer__close')!;
    expect(el.classList).toContain('kw-drawer--closable');
    expect(close.getAttribute('aria-label')).toBe('Fechar gaveta');

    close.click();
    await fixture.whenStable();

    expect(panel.open).toBe(false);
    expect(host.open()).toBe(false);
    expect(host.closedCount()).toBe(1);
  });
});
