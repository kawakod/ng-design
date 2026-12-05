import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwTooltip } from './tooltip';
import { KwTooltipPosition } from './types/tooltip.types';

@Component({
  selector: 'kw-test-tooltip-host',
  imports: [KwTooltip],
  template: `
    <button
      class="host"
      aria-describedby="hint"
      [kwTooltip]="text()"
      [kwTooltipPosition]="position()"
      [kwTooltipDisabled]="disabled()"
    >
      Salvar
    </button>
    <span id="hint">Dica</span>
    <button class="outside">Fora</button>
  `,
})
class TooltipHost {
  readonly text = signal('Salva o rascunho');
  readonly position = signal<KwTooltipPosition>('top');
  readonly disabled = signal(false);
}

@Component({
  selector: 'kw-test-delay-host',
  imports: [KwTooltip],
  template: `<button kwTooltip="Na hora" kwTooltipDelay="0">Sem atraso</button>`,
})
class DelayHost {}

@Component({
  selector: 'kw-test-label-host',
  imports: [KwTooltip],
  template: `<button aria-label="Excluir" kwTooltip="Excluir">x</button>`,
})
class LabelHost {}

@Component({
  selector: 'kw-test-empty-host',
  imports: [KwTooltip],
  template: `<button kwTooltip="" kwTooltipDelay="0">Vazio</button>`,
})
class EmptyHost {}

@Component({
  selector: 'kw-test-dynamic-host',
  imports: [KwTooltip],
  template: `<button kwTooltip="Ajuda" [attr.aria-describedby]="describedBy()">Campo</button>`,
})
class DynamicDescribedByHost {
  readonly describedBy = signal('a');
}

describe('KwTooltip', () => {
  // O jsdom não tem showPopover, hidePopover, :popover-open nem :focus-visible confiável: o teste
  // simula a Popover API e controla quais elementos casam com :focus-visible.
  const openPopovers = new WeakSet<Element>();
  const focusVisible = new WeakSet<Element>();
  const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
  const originalShow = proto['showPopover'];
  const originalHide = proto['hidePopover'];
  const elementProto = Element.prototype as unknown as Record<string, unknown>;
  const originalMatches = Element.prototype.matches;
  const root = document.documentElement;

  const VIEWPORT_WIDTH = 800;
  const VIEWPORT_HEIGHT = 600;
  const TOOLTIP_WIDTH = 100;
  const TOOLTIP_HEIGHT = 24;

  beforeAll(() => {
    proto['showPopover'] = function (this: HTMLElement) {
      openPopovers.add(this);
    };
    proto['hidePopover'] = function (this: HTMLElement) {
      openPopovers.delete(this);
    };
    elementProto['matches'] = function (this: Element, selector: string) {
      if (selector === ':popover-open') return openPopovers.has(this);
      if (selector === ':focus-visible') return focusVisible.has(this);
      return originalMatches.call(this, selector);
    };
    Object.defineProperty(root, 'clientWidth', { configurable: true, value: VIEWPORT_WIDTH });
    Object.defineProperty(root, 'clientHeight', { configurable: true, value: VIEWPORT_HEIGHT });
  });

  afterAll(() => {
    proto['showPopover'] = originalShow;
    proto['hidePopover'] = originalHide;
    elementProto['matches'] = originalMatches;
    delete (root as unknown as Record<string, unknown>)['clientWidth'];
    delete (root as unknown as Record<string, unknown>)['clientHeight'];
  });

  afterEach(() => vi.useRealTimers());

  const isOpen = (el: Element): boolean => openPopovers.has(el);

  const pointer = (type: string, pointerType = 'mouse'): Event => {
    const event = new MouseEvent(type);
    Object.defineProperty(event, 'pointerType', { value: pointerType });
    return event;
  };

  const focusIn = (el: HTMLElement, visible: boolean): void => {
    if (visible) focusVisible.add(el);
    else focusVisible.delete(el);
    el.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  };

  const focusOut = (el: HTMLElement, relatedTarget: Element | null): void => {
    el.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget }));
  };

  const setRect = (el: HTMLElement, left: number, top: number, width = 80, height = 32): void => {
    el.getBoundingClientRect = () =>
      ({
        left,
        top,
        width,
        height,
        right: left + width,
        bottom: top + height,
        x: left,
        y: top,
        toJSON: () => ({}),
      }) as DOMRect;
  };

  const setSize = (tooltip: HTMLElement): void => {
    Object.defineProperty(tooltip, 'offsetWidth', { configurable: true, value: TOOLTIP_WIDTH });
    Object.defineProperty(tooltip, 'offsetHeight', { configurable: true, value: TOOLTIP_HEIGHT });
  };

  const tooltips = (): HTMLElement[] =>
    Array.from(document.body.querySelectorAll<HTMLElement>('[role="tooltip"]'));

  describe('balão, aria-describedby e estados', () => {
    let fixture: ComponentFixture<TooltipHost>;
    let host: TooltipHost;
    let button: HTMLButtonElement;
    let outside: HTMLButtonElement;
    let tooltip: HTMLElement;

    beforeEach(async () => {
      fixture = TestBed.createComponent(TooltipHost);
      host = fixture.componentInstance;
      await fixture.whenStable();
      const el: HTMLElement = fixture.nativeElement;
      button = el.querySelector('.host')!;
      outside = el.querySelector('.outside')!;
      const id = button.getAttribute('aria-describedby')!.split(' ').at(-1)!;
      tooltip = document.getElementById(id)!;
      setRect(button, 300, 300);
      setSize(tooltip);
    });

    it('cria o balão no body e liga o id ao aria-describedby, preservando o estático', async () => {
      expect(tooltip).not.toBeNull();
      expect(tooltip.parentElement).toBe(document.body);
      expect(tooltip.id).toMatch(/^kw-tooltip-\d+$/);
      expect(tooltip.getAttribute('role')).toBe('tooltip');
      expect(tooltip.getAttribute('popover')).toBe('manual');
      expect(tooltip.textContent).toBe('Salva o rascunho');
      expect(button.getAttribute('aria-describedby')).toBe(`hint ${tooltip.id}`);
    });

    it('ao desabilitar, o aria-describedby volta ao valor do consumidor', async () => {
      host.disabled.set(true);
      await fixture.whenStable();

      expect(button.getAttribute('aria-describedby')).toBe('hint');

      host.disabled.set(false);
      await fixture.whenStable();

      expect(button.getAttribute('aria-describedby')).toBe(`hint ${tooltip.id}`);
    });

    it('usa textContent: um texto com <b> aparece literal', async () => {
      host.text.set('<b>negrito</b>');
      await fixture.whenStable();

      expect(tooltip.textContent).toBe('<b>negrito</b>');
      expect(tooltip.children.length).toBe(0);
    });

    it('abre no hover do mouse só depois de kwTooltipDelay (300ms)', async () => {
      vi.useFakeTimers();
      button.dispatchEvent(pointer('pointerenter'));
      vi.advanceTimersByTime(299);

      expect(isOpen(tooltip)).toBe(false);

      vi.advanceTimersByTime(1);

      expect(isOpen(tooltip)).toBe(true);
    });

    it('pointerenter de toque não abre', async () => {
      vi.useFakeTimers();
      button.dispatchEvent(pointer('pointerenter', 'touch'));
      vi.advanceTimersByTime(1000);

      expect(isOpen(tooltip)).toBe(false);
    });

    it('pointerleave fecha depois de 100ms; o ponteiro no balão cancela o fechamento', async () => {
      vi.useFakeTimers();
      button.dispatchEvent(pointer('pointerenter'));
      vi.advanceTimersByTime(300);
      button.dispatchEvent(pointer('pointerleave'));
      vi.advanceTimersByTime(99);

      expect(isOpen(tooltip)).toBe(true);

      vi.advanceTimersByTime(1);

      expect(isOpen(tooltip)).toBe(false);

      button.dispatchEvent(pointer('pointerenter'));
      vi.advanceTimersByTime(300);
      button.dispatchEvent(pointer('pointerleave'));
      tooltip.dispatchEvent(pointer('pointerenter'));
      vi.advanceTimersByTime(500);

      expect(isOpen(tooltip)).toBe(true);

      tooltip.dispatchEvent(pointer('pointerleave'));
      vi.advanceTimersByTime(100);

      expect(isOpen(tooltip)).toBe(false);
    });

    it('focusin com :focus-visible abre na hora; sem :focus-visible, não abre', async () => {
      focusIn(button, false);

      expect(isOpen(tooltip)).toBe(false);

      focusIn(button, true);

      expect(isOpen(tooltip)).toBe(true);
    });

    it('com foco de teclado, pointerleave não fecha; focusout para fora do host fecha', async () => {
      vi.useFakeTimers();
      focusIn(button, true);
      button.dispatchEvent(pointer('pointerenter'));
      button.dispatchEvent(pointer('pointerleave'));
      vi.advanceTimersByTime(1000);

      expect(isOpen(tooltip)).toBe(true);

      focusOut(button, outside);

      expect(isOpen(tooltip)).toBe(false);
    });

    it('Esc fecha o balão aberto sem preventDefault', async () => {
      focusIn(button, true);
      const event = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      });
      document.dispatchEvent(event);

      expect(isOpen(tooltip)).toBe(false);
      expect(event.defaultPrevented).toBe(false);
    });

    it('kwTooltipDisabled não abre; desabilitar com o balão aberto fecha', async () => {
      focusIn(button, true);

      expect(isOpen(tooltip)).toBe(true);

      host.disabled.set(true);
      await fixture.whenStable();

      expect(isOpen(tooltip)).toBe(false);

      focusIn(button, true);

      expect(isOpen(tooltip)).toBe(false);
    });

    it('liga scroll, resize e keydown ao abrir e os solta ao fechar', async () => {
      const add = vi.spyOn(window, 'addEventListener');
      const remove = vi.spyOn(window, 'removeEventListener');
      const addDoc = vi.spyOn(document, 'addEventListener');
      const removeDoc = vi.spyOn(document, 'removeEventListener');

      expect(add).not.toHaveBeenCalledWith('scroll', expect.anything(), expect.anything());

      focusIn(button, true);

      expect(add).toHaveBeenCalledWith('scroll', expect.any(Function), {
        capture: true,
        passive: true,
      });
      expect(add).toHaveBeenCalledWith('resize', expect.any(Function), { passive: true });
      expect(addDoc).toHaveBeenCalledWith('keydown', expect.any(Function));

      focusOut(button, outside);

      expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function), { capture: true });
      expect(remove).toHaveBeenCalledWith('resize', expect.any(Function));
      expect(removeDoc).toHaveBeenCalledWith('keydown', expect.any(Function));

      add.mockRestore();
      remove.mockRestore();
      addDoc.mockRestore();
      removeDoc.mockRestore();
    });

    it('rolagem reposiciona; com o host fora da janela, fecha', async () => {
      focusIn(button, true);
      setRect(button, 300, 200);
      window.dispatchEvent(new Event('scroll'));

      expect(tooltip.style.top).toBe(`${200 - TOOLTIP_HEIGHT - 8}px`);
      expect(isOpen(tooltip)).toBe(true);

      setRect(button, 300, -100);
      window.dispatchEvent(new Event('scroll'));

      expect(isOpen(tooltip)).toBe(false);
    });

    it('no topo da janela, top inverte para baixo; com espaço, fica em cima', async () => {
      setRect(button, 300, 4);
      focusIn(button, true);

      expect(tooltip.classList).toContain('kw-tooltip--bottom');
      expect(tooltip.style.top).toBe(`${4 + 32 + 8}px`);

      focusOut(button, outside);
      setRect(button, 300, 300);
      focusIn(button, true);

      expect(tooltip.classList).toContain('kw-tooltip--top');
      expect(tooltip.classList).not.toContain('kw-tooltip--bottom');
      expect(tooltip.style.top).toBe(`${300 - TOOLTIP_HEIGHT - 8}px`);
    });

    it('left sem espaço inverte para a direita', async () => {
      host.position.set('left');
      await fixture.whenStable();
      setRect(button, 0, 300);
      focusIn(button, true);

      expect(tooltip.classList).toContain('kw-tooltip--right');
      expect(tooltip.style.left).toBe(`${80 + 8}px`);
    });

    it('o left fica sempre entre EDGE e viewport - largura - EDGE', async () => {
      setRect(button, 0, 300, 20);
      focusIn(button, true);

      expect(tooltip.style.left).toBe('8px');

      focusOut(button, outside);
      setRect(button, VIEWPORT_WIDTH - 20, 300, 20);
      focusIn(button, true);

      expect(tooltip.style.left).toBe(`${VIEWPORT_WIDTH - TOOLTIP_WIDTH - 8}px`);
    });

    it('destruir remove o balão, o id do aria-describedby e os listeners', async () => {
      focusIn(button, true);
      const remove = vi.spyOn(window, 'removeEventListener');
      const removeDoc = vi.spyOn(document, 'removeEventListener');
      const removeTooltip = vi.spyOn(tooltip, 'removeEventListener');

      fixture.destroy();

      expect(document.body.contains(tooltip)).toBe(false);
      expect(button.getAttribute('aria-describedby')).toBe('hint');
      expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function), { capture: true });
      expect(remove).toHaveBeenCalledWith('resize', expect.any(Function));
      expect(removeDoc).toHaveBeenCalledWith('keydown', expect.any(Function));
      expect(removeTooltip).toHaveBeenCalledWith('pointerenter', expect.any(Function));
      expect(removeTooltip).toHaveBeenCalledWith('pointerleave', expect.any(Function));

      remove.mockRestore();
      removeDoc.mockRestore();
    });
  });

  it('kwTooltipDelay="0" estático abre na hora', async () => {
    const fixture = TestBed.createComponent(DelayHost);
    await fixture.whenStable();
    const button: HTMLElement = fixture.nativeElement.querySelector('button');
    const [tooltip] = tooltips();
    setSize(tooltip);

    button.dispatchEvent(pointer('pointerenter'));

    expect(isOpen(tooltip)).toBe(true);
  });

  it('com aria-label igual ao texto, o id não é ligado', async () => {
    const fixture = TestBed.createComponent(LabelHost);
    await fixture.whenStable();
    const button: HTMLElement = fixture.nativeElement.querySelector('button');

    expect(tooltips().length).toBe(1);
    expect(button.hasAttribute('aria-describedby')).toBe(false);
  });

  it('kwTooltip="" não abre nem liga o aria-describedby', async () => {
    const fixture = TestBed.createComponent(EmptyHost);
    await fixture.whenStable();
    const button: HTMLElement = fixture.nativeElement.querySelector('button');
    const [tooltip] = tooltips();

    button.dispatchEvent(pointer('pointerenter'));
    focusIn(button, true);

    expect(isOpen(tooltip)).toBe(false);
    expect(button.hasAttribute('aria-describedby')).toBe(false);
  });

  it('com [attr.aria-describedby] dinâmico que muda, o id volta ao atributo', async () => {
    const fixture = TestBed.createComponent(DynamicDescribedByHost);
    await fixture.whenStable();
    const button: HTMLElement = fixture.nativeElement.querySelector('button');
    const [tooltip] = tooltips();

    expect(button.getAttribute('aria-describedby')).toBe(`a ${tooltip.id}`);

    fixture.componentInstance.describedBy.set('b c');
    await fixture.whenStable();

    expect(button.getAttribute('aria-describedby')).toBe(`b c ${tooltip.id}`);
  });
});
