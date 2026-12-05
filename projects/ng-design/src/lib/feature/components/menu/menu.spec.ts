import { CUSTOM_ELEMENTS_SCHEMA, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwMenu } from './menu';
import { KwMenuItem } from './menu-item';
import { KwMenuTrigger } from './menu-trigger';
import { KwMenuPosition } from './types/menu.types';
import { KwColor } from '../../../core/theme/types/kw-color';

@Component({
  selector: 'kw-test-menu-host',
  imports: [KwMenu, KwMenuItem, KwMenuTrigger],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <button [kwMenuTriggerFor]="menu" [kwMenuPosition]="position()">Ações</button>
    <p>Conteúdo entre o gatilho e o menu.</p>
    <kw-menu #menu="kwMenu" [label]="label()">
      <button kw-menu-item (click)="clicked.set('editar')">
        <kw-icon name="edit"></kw-icon>
        Editar
      </button>
      <button kw-menu-item [disabled]="disabled()" (click)="clicked.set('duplicar')">
        Duplicar
      </button>
      <a kw-menu-item href="#detalhes" (click)="onLink($event)">Detalhes</a>
      <button kw-menu-item class="extra" [color]="color()">Excluir</button>
    </kw-menu>
  `,
})
class MenuHost {
  readonly position = signal<KwMenuPosition>('bottom-end');
  readonly label = signal<string | undefined>(undefined);
  readonly disabled = signal(false);
  readonly color = signal<KwColor | null>('danger');
  readonly clicked = signal<string | null>(null);

  onLink(event: Event): void {
    event.preventDefault();
    this.clicked.set('detalhes');
  }
}

@Component({
  selector: 'kw-test-two-menus-host',
  imports: [KwMenu, KwMenuItem, KwMenuTrigger],
  template: `
    <button class="first" [kwMenuTriggerFor]="first">Primeiro</button>
    <button class="second" [kwMenuTriggerFor]="second">Segundo</button>
    <kw-menu #first="kwMenu" label="Menu um">
      <button kw-menu-item>Um</button>
    </kw-menu>
    <kw-menu #second="kwMenu" label="Ignorado">
      <span kw-menu-header>Conta</span>
      <button kw-menu-item>Sair</button>
    </kw-menu>
  `,
})
class TwoMenusHost {}

@Component({
  selector: 'kw-test-state-host',
  imports: [KwMenu, KwMenuItem, KwMenuTrigger],
  template: `
    <button [kwMenuTriggerFor]="menu">Navegar</button>
    <kw-menu #menu="kwMenu">
      <a kw-menu-item href="#inicio" [active]="active()">Início</a>
      <button kw-menu-item [active]="active()">Filtro atual</button>
      <button kw-menu-item disabled>Indisponível</button>
      <a kw-menu-item href="#fixo" aria-disabled="true">Bloqueado</a>
    </kw-menu>
  `,
})
class StateHost {
  readonly active = signal(true);
}

@Component({
  selector: 'kw-test-hover-host',
  imports: [KwMenu, KwMenuItem, KwMenuTrigger],
  template: `
    <button [kwMenuTriggerFor]="menu" kwMenuOpenOnHover>Passe o mouse</button>
    <kw-menu #menu="kwMenu">
      <button kw-menu-item>Um</button>
    </kw-menu>
  `,
})
class HoverHost {}

@Component({
  selector: 'kw-test-switch-host',
  imports: [KwMenu, KwMenuItem, KwMenuTrigger],
  template: `
    <button [kwMenuTriggerFor]="useSecond() ? second : first">Trocar</button>
    <kw-menu #first="kwMenu" label="A">
      <button kw-menu-item>A1</button>
    </kw-menu>
    <kw-menu #second="kwMenu" label="B">
      <button kw-menu-item>B1</button>
    </kw-menu>
  `,
})
class SwitchHost {
  readonly useSecond = signal(false);
}

describe('KwMenu', () => {
  // O jsdom não tem showPopover, hidePopover, :popover-open nem ToggleEvent: o teste simula a
  // Popover API e dispara o `toggle` à mão, de forma síncrona.
  const openPanels = new WeakSet<Element>();
  const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
  const originalShow = proto['showPopover'];
  const originalHide = proto['hidePopover'];
  const elementProto = Element.prototype as unknown as Record<string, unknown>;
  const originalMatches = Element.prototype.matches;

  beforeAll(() => {
    proto['showPopover'] = function (this: HTMLElement) {
      if (openPanels.has(this)) return;
      openPanels.add(this);
      // A folha padrão do jsdom esconde [popover] fechado (display: none), o que impede o foco.
      this.style.setProperty('display', 'flex');
      this.dispatchEvent(new Event('toggle'));
    };
    proto['hidePopover'] = function (this: HTMLElement) {
      if (!openPanels.has(this)) return;
      openPanels.delete(this);
      this.style.removeProperty('display');
      this.dispatchEvent(new Event('toggle'));
    };
    elementProto['matches'] = function (this: Element, selector: string) {
      return selector === ':popover-open'
        ? openPanels.has(this)
        : originalMatches.call(this, selector);
    };
  });

  afterAll(() => {
    proto['showPopover'] = originalShow;
    proto['hidePopover'] = originalHide;
    elementProto['matches'] = originalMatches;
  });

  const isOpen = (panel: Element): boolean => openPanels.has(panel);

  const press = (el: Element, key: string): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    el.dispatchEvent(event);
    return event;
  };

  const pointer = (type: string): Event => {
    const event = new MouseEvent(type);
    Object.defineProperty(event, 'pointerType', { value: 'mouse' });
    return event;
  };

  describe('gatilho, painel e itens', () => {
    let fixture: ComponentFixture<MenuHost>;
    let host: MenuHost;
    let trigger: HTMLButtonElement;
    let panel: HTMLElement;
    let menu: HTMLElement;
    let items: HTMLElement[];

    beforeEach(async () => {
      fixture = TestBed.createComponent(MenuHost);
      host = fixture.componentInstance;
      await fixture.whenStable();
      const root: HTMLElement = fixture.nativeElement;
      trigger = root.querySelector('.kw-menu-trigger')!;
      panel = root.querySelector('.kw-menu__panel')!;
      menu = root.querySelector('[role="menu"]')!;
      items = Array.from(root.querySelectorAll<HTMLElement>('[kw-menu-item]'));
    });

    it('expõe os atributos ARIA do gatilho e dos itens', async () => {
      expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      expect(trigger.getAttribute('aria-controls')).toBe(menu.id);
      expect(panel.getAttribute('popover')).toBe('auto');
      expect(panel.hasAttribute('role')).toBe(false);
      for (const item of items) {
        expect(item.getAttribute('role')).toBe('menuitem');
        expect(item.getAttribute('tabindex')).toBe('-1');
      }
    });

    it('sem label nem cabeçalho, o menu é nomeado pelo gatilho; com label, pelo label', async () => {
      expect(trigger.id).toMatch(/^kw-menu-trigger-\d+$/);
      expect(menu.getAttribute('aria-labelledby')).toBe(trigger.id);
      expect(menu.hasAttribute('aria-label')).toBe(false);

      host.label.set('Ações do arquivo');
      await fixture.whenStable();

      expect(menu.getAttribute('aria-label')).toBe('Ações do arquivo');
      expect(menu.hasAttribute('aria-labelledby')).toBe(false);
    });

    it('funciona com o menu declarado depois do gatilho: o clique abre e foca o primeiro item', async () => {
      trigger.click();
      await fixture.whenStable();

      expect(isOpen(panel)).toBe(true);
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
      expect(document.activeElement).toBe(items[0]);
    });

    it('o segundo clique fecha e devolve o foco ao gatilho', async () => {
      trigger.click();
      trigger.click();
      await fixture.whenStable();

      expect(isOpen(panel)).toBe(false);
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(trigger);
    });

    it('seta para baixo no gatilho abre no primeiro item; para cima, no último', async () => {
      const down = press(trigger, 'ArrowDown');

      expect(down.defaultPrevented).toBe(true);
      expect(isOpen(panel)).toBe(true);
      expect(document.activeElement).toBe(items[0]);

      press(items[0], 'Tab');
      const up = press(trigger, 'ArrowUp');

      expect(up.defaultPrevented).toBe(true);
      expect(isOpen(panel)).toBe(true);
      expect(document.activeElement).toBe(items.at(-1));
    });

    it('seta para a direita no gatilho só abre nas posições right-*', async () => {
      const ignored = press(trigger, 'ArrowRight');

      expect(ignored.defaultPrevented).toBe(false);
      expect(isOpen(panel)).toBe(false);

      host.position.set('right-start');
      await fixture.whenStable();
      press(trigger, 'ArrowRight');

      expect(isOpen(panel)).toBe(true);
      expect(document.activeElement).toBe(items[0]);
    });

    it('setas em ciclo, Home e End movem o foco no painel', async () => {
      press(trigger, 'ArrowDown');

      press(items[0], 'ArrowUp');
      expect(document.activeElement).toBe(items[3]);

      press(items[3], 'ArrowDown');
      expect(document.activeElement).toBe(items[0]);

      press(items[0], 'End');
      expect(document.activeElement).toBe(items[3]);

      press(items[3], 'Home');
      expect(document.activeElement).toBe(items[0]);
    });

    it('typeahead: uma letra leva ao próximo item que começa com ela, em ciclo', async () => {
      press(trigger, 'ArrowDown');

      const event = press(items[0], 'd');
      expect(event.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(items[1]);

      press(items[1], 'D');
      expect(document.activeElement).toBe(items[2]);

      press(items[2], 'e');
      expect(document.activeElement).toBe(items[3]);

      press(items[3], 'e');
      expect(document.activeElement).toBe(items[0]);
    });

    it('typeahead ignora atalhos com Ctrl', async () => {
      press(trigger, 'ArrowDown');
      const event = new KeyboardEvent('keydown', {
        key: 'd',
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      });
      items[0].dispatchEvent(event);

      expect(event.defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(items[0]);
    });

    it('Tab fecha o menu e devolve o foco ao gatilho sem cancelar a tecla', async () => {
      press(trigger, 'ArrowDown');
      const event = press(items[0], 'Tab');
      await fixture.whenStable();

      expect(event.defaultPrevented).toBe(false);
      expect(isOpen(panel)).toBe(false);
      expect(document.activeElement).toBe(trigger);
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
    });

    it('seta para a esquerda fecha só o menu lateral', async () => {
      press(trigger, 'ArrowDown');
      press(items[0], 'ArrowLeft');
      expect(isOpen(panel)).toBe(true);

      host.position.set('right-end');
      await fixture.whenStable();
      press(items[0], 'ArrowLeft');

      expect(isOpen(panel)).toBe(false);
      expect(document.activeElement).toBe(trigger);
    });

    it('o clique no item roda o (click) do consumidor e fecha o menu', async () => {
      trigger.click();
      items[0].click();
      await fixture.whenStable();

      expect(host.clicked()).toBe('editar');
      expect(isOpen(panel)).toBe(false);
      expect(document.activeElement).toBe(trigger);
    });

    it('Espaço aciona o <a> e impede a rolagem da página', async () => {
      press(trigger, 'ArrowDown');
      press(items[0], 'End');
      press(items[3], 'ArrowUp');
      expect(document.activeElement).toBe(items[2]);

      const event = press(items[2], ' ');

      expect(event.defaultPrevented).toBe(true);
      expect(host.clicked()).toBe('detalhes');
      expect(isOpen(panel)).toBe(false);
    });

    it('item desabilitado usa aria-disabled, continua focável pelas setas e bloqueia o clique', async () => {
      host.disabled.set(true);
      await fixture.whenStable();

      expect(items[1].getAttribute('aria-disabled')).toBe('true');
      expect(items[1].hasAttribute('disabled')).toBe(false);

      press(trigger, 'ArrowDown');
      press(items[0], 'ArrowDown');
      expect(document.activeElement).toBe(items[1]);

      // A seta não fica presa no item desabilitado.
      press(items[1], 'ArrowDown');
      expect(document.activeElement).toBe(items[2]);

      items[1].click();
      expect(host.clicked()).toBe(null);
      expect(isOpen(panel)).toBe(true);

      host.disabled.set(false);
      await fixture.whenStable();
      items[1].click();

      expect(items[1].hasAttribute('aria-disabled')).toBe(false);
      expect(host.clicked()).toBe('duplicar');
    });

    it('aplica a classe de cor preservando a classe base e as do consumidor', async () => {
      const item = items[3];
      expect(item.classList).toContain('kw-menu-item');
      expect(item.classList).toContain('kw-menu-item--danger');
      expect(item.classList).toContain('extra');

      host.color.set('success');
      await fixture.whenStable();

      expect(item.classList).toContain('kw-menu-item--success');
      expect(item.classList).not.toContain('kw-menu-item--danger');
      expect(item.classList).toContain('kw-menu-item');
      expect(item.classList).toContain('extra');

      host.color.set(null);
      await fixture.whenStable();

      expect(item.classList).not.toContain('kw-menu-item--success');
      expect(item.classList).toContain('kw-menu-item');
      expect(item.classList).toContain('extra');
    });

    it('liga scroll e resize da janela só enquanto o menu está aberto', async () => {
      const add = vi.spyOn(window, 'addEventListener');
      const remove = vi.spyOn(window, 'removeEventListener');
      const types = (spy: typeof add) => spy.mock.calls.map(([type]) => type);

      try {
        expect(types(add)).not.toContain('scroll');

        trigger.click();
        expect(types(add)).toEqual(expect.arrayContaining(['scroll', 'resize']));
        expect(types(remove)).not.toContain('scroll');

        trigger.click();
        expect(types(remove)).toEqual(expect.arrayContaining(['scroll', 'resize']));
      } finally {
        add.mockRestore();
        remove.mockRestore();
      }
    });

    it('remove os listeners do painel e da janela ao destruir', async () => {
      trigger.click();
      const panelRemove = vi.spyOn(panel, 'removeEventListener');
      const windowRemove = vi.spyOn(window, 'removeEventListener');

      try {
        fixture.destroy();

        const panelTypes = panelRemove.mock.calls.map(([type]) => type);
        expect(panelTypes).toEqual(
          expect.arrayContaining(['toggle', 'keydown', 'pointerenter', 'pointerleave']),
        );
        const windowTypes = windowRemove.mock.calls.map(([type]) => type);
        expect(windowTypes).toEqual(expect.arrayContaining(['scroll', 'resize']));
      } finally {
        panelRemove.mockRestore();
        windowRemove.mockRestore();
      }
    });
  });

  describe('estrutura e ids', () => {
    it('gera ids únicos e aponta aria-controls para o role="menu" de cada menu', async () => {
      const fixture = TestBed.createComponent(TwoMenusHost);
      await fixture.whenStable();
      const root: HTMLElement = fixture.nativeElement;
      const [firstMenu, secondMenu] = Array.from(root.querySelectorAll('[role="menu"]'));

      expect(firstMenu.id).not.toBe(secondMenu.id);
      expect(root.querySelector('.first')?.getAttribute('aria-controls')).toBe(firstMenu.id);
      expect(root.querySelector('.second')?.getAttribute('aria-controls')).toBe(secondMenu.id);
      expect(root.querySelector('.first')?.id).not.toBe(root.querySelector('.second')?.id);
    });

    it('o cabeçalho fica fora do role="menu" e nomeia o menu', async () => {
      const fixture = TestBed.createComponent(TwoMenusHost);
      await fixture.whenStable();
      const root: HTMLElement = fixture.nativeElement;
      const menus = Array.from(root.querySelectorAll('[role="menu"]'));
      const [firstMenu, secondMenu] = menus;
      const header = root.querySelectorAll<HTMLElement>('.kw-menu__header')[1];

      expect(header.textContent).toContain('Conta');
      expect(secondMenu.contains(header)).toBe(false);
      expect(secondMenu.getAttribute('aria-labelledby')).toBe(header.id);
      expect(secondMenu.hasAttribute('aria-label')).toBe(false);
      expect(
        Array.from(secondMenu.children).every((el) => el.getAttribute('role') === 'menuitem'),
      ).toBe(true);

      expect(firstMenu.getAttribute('aria-label')).toBe('Menu um');
      expect(firstMenu.hasAttribute('aria-labelledby')).toBe(false);
    });
  });

  describe('estado dos itens', () => {
    let fixture: ComponentFixture<StateHost>;
    let items: HTMLElement[];

    beforeEach(async () => {
      fixture = TestBed.createComponent(StateHost);
      await fixture.whenStable();
      items = Array.from(fixture.nativeElement.querySelectorAll('[kw-menu-item]'));
    });

    it('active expõe aria-current="page" no <a> e aria-current="true" no <button>', async () => {
      expect(items[0].getAttribute('aria-current')).toBe('page');
      expect(items[1].getAttribute('aria-current')).toBe('true');
      expect(items[0].classList).toContain('kw-menu-item--active');

      fixture.componentInstance.active.set(false);
      await fixture.whenStable();

      expect(items[0].hasAttribute('aria-current')).toBe(false);
      expect(items[1].hasAttribute('aria-current')).toBe(false);
      expect(items[0].classList).not.toContain('kw-menu-item--active');
    });

    it('disabled estático não vira disabled nativo: o item fica focável com aria-disabled', async () => {
      expect(items[2].hasAttribute('disabled')).toBe(false);
      expect(items[2].getAttribute('aria-disabled')).toBe('true');

      fixture.nativeElement.querySelector('.kw-menu-trigger').click();
      items[2].focus();
      expect(document.activeElement).toBe(items[2]);
    });

    it('aria-disabled="true" estático é mantido e bloqueia o clique', async () => {
      const event = new MouseEvent('click', { bubbles: true, cancelable: true });
      items[3].dispatchEvent(event);

      expect(items[3].getAttribute('aria-disabled')).toBe('true');
      expect(event.defaultPrevented).toBe(true);
    });
  });

  describe('hover', () => {
    afterEach(() => vi.useRealTimers());

    it('abre 80ms depois de o mouse entrar e fecha 200ms depois de sair', async () => {
      const fixture = TestBed.createComponent(HoverHost);
      await fixture.whenStable();
      const root: HTMLElement = fixture.nativeElement;
      const trigger = root.querySelector<HTMLElement>('.kw-menu-trigger')!;
      const panel = root.querySelector<HTMLElement>('.kw-menu__panel')!;

      vi.useFakeTimers();
      trigger.dispatchEvent(pointer('pointerenter'));
      vi.advanceTimersByTime(79);
      expect(isOpen(panel)).toBe(false);

      vi.advanceTimersByTime(1);
      expect(isOpen(panel)).toBe(true);

      trigger.dispatchEvent(pointer('pointerleave'));
      vi.advanceTimersByTime(199);
      expect(isOpen(panel)).toBe(true);

      vi.advanceTimersByTime(1);
      expect(isOpen(panel)).toBe(false);

      // Deixa a detecção de mudanças agendada durante os timers falsos rodar antes de voltar.
      vi.runOnlyPendingTimers();
      vi.useRealTimers();
      await fixture.whenStable();

      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).not.toBe(trigger);
    });

    it('o ponteiro no painel cancela o fechamento', async () => {
      const fixture = TestBed.createComponent(HoverHost);
      await fixture.whenStable();
      const root: HTMLElement = fixture.nativeElement;
      const trigger = root.querySelector<HTMLElement>('.kw-menu-trigger')!;
      const panel = root.querySelector<HTMLElement>('.kw-menu__panel')!;

      vi.useFakeTimers();
      trigger.dispatchEvent(pointer('pointerenter'));
      vi.advanceTimersByTime(80);
      trigger.dispatchEvent(pointer('pointerleave'));
      panel.dispatchEvent(pointer('pointerenter'));
      vi.advanceTimersByTime(500);

      expect(isOpen(panel)).toBe(true);

      vi.runOnlyPendingTimers();
      vi.useRealTimers();
      await fixture.whenStable();
    });
  });

  describe('troca de kwMenuTriggerFor', () => {
    it('solta o painel anterior e passa a controlar o novo', async () => {
      const fixture = TestBed.createComponent(SwitchHost);
      await fixture.whenStable();
      const root: HTMLElement = fixture.nativeElement;
      const trigger = root.querySelector<HTMLElement>('.kw-menu-trigger')!;
      const [firstPanel, secondPanel] = Array.from(
        root.querySelectorAll<HTMLElement>('.kw-menu__panel'),
      );
      const [, secondMenu] = Array.from(root.querySelectorAll<HTMLElement>('[role="menu"]'));
      const remove = vi.spyOn(firstPanel, 'removeEventListener');

      fixture.componentInstance.useSecond.set(true);
      await fixture.whenStable();

      expect(remove.mock.calls.map(([type]) => type)).toEqual(
        expect.arrayContaining(['toggle', 'keydown', 'pointerenter', 'pointerleave']),
      );
      expect(trigger.getAttribute('aria-controls')).toBe(secondMenu.id);

      trigger.click();
      await fixture.whenStable();

      expect(isOpen(secondPanel)).toBe(true);
      expect(isOpen(firstPanel)).toBe(false);
      expect(trigger.getAttribute('aria-expanded')).toBe('true');

      // O toggle do painel antigo não mexe mais no gatilho.
      firstPanel.dispatchEvent(new Event('toggle'));
      await fixture.whenStable();
      expect(trigger.getAttribute('aria-expanded')).toBe('true');

      remove.mockRestore();
    });
  });
});
