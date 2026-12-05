import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwTab } from './tab';
import { KwTabPanel } from './tab-panel';
import { KwTabs } from './tabs';

@Component({
  selector: 'kw-test-tablist-host',
  imports: [KwTabs, KwTab, KwTabPanel],
  template: `
    <div kw-tabs #tabs="kwTabs" label="Projeto" [(value)]="value" [style.direction]="direction()">
      <button kw-tab value="overview" class="extra">Visão geral</button>
      <button kw-tab value="activity" [disabled]="disabled()" (click)="clicks.set(clicks() + 1)">
        Atividade
      </button>
      <button kw-tab value="settings">Ajustes</button>
      <button kw-tab value="help">Ajuda</button>
    </div>
    <div kw-tab-panel [for]="tabs" value="overview">Painel visão geral</div>
    <div kw-tab-panel [for]="tabs" value="activity">Painel atividade</div>
    @if (showSettingsPanel()) {
      <div kw-tab-panel [for]="tabs" value="settings">Painel ajustes</div>
    }
  `,
})
class TablistHost {
  readonly value = signal<string | null>(null);
  readonly disabled = signal(false);
  readonly direction = signal<'ltr' | 'rtl'>('ltr');
  readonly showSettingsPanel = signal(true);
  readonly clicks = signal(0);
}

@Component({
  selector: 'kw-test-nav-host',
  imports: [KwTabs, KwTab],
  template: `
    <nav kw-tabs label="Seções">
      <a kw-tab href="#a" class="extra" [active]="active() === 'a'">Seção A</a>
      <a kw-tab href="#b" [active]="active() === 'b'">Seção B</a>
    </nav>
  `,
})
class NavHost {
  readonly active = signal<'a' | 'b'>('a');
}

describe('KwTabs', () => {
  const press = (el: Element, key: string): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    el.dispatchEvent(event);
    return event;
  };

  describe('modo tablist', () => {
    let fixture: ComponentFixture<TablistHost>;
    let host: TablistHost;
    let root: HTMLElement;
    let tablist: HTMLElement;
    let tabs: HTMLButtonElement[];

    const panels = (): HTMLElement[] =>
      Array.from(root.querySelectorAll<HTMLElement>('[kw-tab-panel]'));

    const selected = (): string[] =>
      tabs.filter((tab) => tab.getAttribute('aria-selected') === 'true').map((tab) => tab.value);

    beforeEach(async () => {
      fixture = TestBed.createComponent(TablistHost);
      host = fixture.componentInstance;
      await fixture.whenStable();
      root = fixture.nativeElement;
      tablist = root.querySelector('.kw-tabs')!;
      tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[kw-tab]'));
    });

    it('expõe tablist e tabs com aria-selected e roving tabindex', () => {
      expect(tablist.getAttribute('role')).toBe('tablist');
      expect(tablist.getAttribute('aria-label')).toBe('Projeto');
      expect(tablist.getAttribute('aria-orientation')).toBe('horizontal');

      for (const tab of tabs) {
        expect(tab.getAttribute('role')).toBe('tab');
        expect(tab.getAttribute('type')).toBe('button');
        expect(tab.id).toMatch(/^kw-tab-\d+$/);
      }
      expect(tabs.map((tab) => tab.getAttribute('aria-selected'))).toEqual([
        'true',
        'false',
        'false',
        'false',
      ]);
      expect(tabs.map((tab) => tab.getAttribute('tabindex'))).toEqual(['0', '-1', '-1', '-1']);
    });

    it('sem value, seleciona a primeira habilitada; [(value)] sincroniza nos dois sentidos', async () => {
      expect(host.value()).toBeNull();
      expect(selected()).toEqual(['overview']);

      host.value.set('settings');
      await fixture.whenStable();
      expect(selected()).toEqual(['settings']);
      expect(tabs[2].getAttribute('tabindex')).toBe('0');

      tabs[3].click();
      await fixture.whenStable();
      expect(host.value()).toBe('help');
      expect(selected()).toEqual(['help']);
    });

    it('value desconhecido ou desabilitado cai na primeira habilitada, sem reescrever o model', async () => {
      host.value.set('inexistente');
      await fixture.whenStable();
      expect(selected()).toEqual(['overview']);
      expect(host.value()).toBe('inexistente');

      host.value.set('activity');
      host.disabled.set(true);
      await fixture.whenStable();
      expect(selected()).toEqual(['overview']);
      expect(host.value()).toBe('activity');
    });

    it('ArrowRight e ArrowLeft movem foco e seleção em ciclo', async () => {
      tabs[0].focus();

      const event = press(tabs[0], 'ArrowRight');
      await fixture.whenStable();
      expect(event.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(tabs[1]);
      expect(host.value()).toBe('activity');

      press(tabs[1], 'ArrowLeft');
      await fixture.whenStable();
      expect(document.activeElement).toBe(tabs[0]);
      expect(host.value()).toBe('overview');

      press(tabs[0], 'ArrowLeft');
      await fixture.whenStable();
      expect(document.activeElement).toBe(tabs[3]);
      expect(host.value()).toBe('help');

      press(tabs[3], 'ArrowRight');
      await fixture.whenStable();
      expect(document.activeElement).toBe(tabs[0]);
      expect(selected()).toEqual(['overview']);
    });

    it('Home e End vão à primeira e à última; outras teclas passam', async () => {
      tabs[1].focus();

      press(tabs[1], 'End');
      await fixture.whenStable();
      expect(document.activeElement).toBe(tabs[3]);
      expect(host.value()).toBe('help');

      press(tabs[3], 'Home');
      await fixture.whenStable();
      expect(document.activeElement).toBe(tabs[0]);
      expect(host.value()).toBe('overview');

      const other = press(tabs[0], 'ArrowDown');
      expect(other.defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(tabs[0]);
    });

    it('a aba desabilitada é pulada pelas setas', async () => {
      host.disabled.set(true);
      await fixture.whenStable();
      expect(tabs[1].getAttribute('aria-disabled')).toBe('true');
      expect(tabs[1].hasAttribute('disabled')).toBe(false);

      tabs[0].focus();
      press(tabs[0], 'ArrowRight');
      await fixture.whenStable();
      expect(document.activeElement).toBe(tabs[2]);
      expect(host.value()).toBe('settings');

      press(tabs[2], 'ArrowLeft');
      await fixture.whenStable();
      expect(document.activeElement).toBe(tabs[0]);
      expect(host.value()).toBe('overview');
    });

    it('em RTL, as setas se invertem', async () => {
      host.direction.set('rtl');
      await fixture.whenStable();
      tabs[0].focus();

      press(tabs[0], 'ArrowLeft');
      await fixture.whenStable();
      expect(document.activeElement).toBe(tabs[1]);
      expect(host.value()).toBe('activity');

      press(tabs[1], 'ArrowRight');
      await fixture.whenStable();
      expect(document.activeElement).toBe(tabs[0]);
      expect(host.value()).toBe('overview');
    });

    it('clique numa aba desabilitada não seleciona nem chama o (click) do consumidor', async () => {
      tabs[1].click();
      await fixture.whenStable();
      expect(host.clicks()).toBe(1);
      expect(host.value()).toBe('activity');

      host.value.set('overview');
      host.disabled.set(true);
      await fixture.whenStable();

      tabs[1].click();
      await fixture.whenStable();
      expect(host.clicks()).toBe(1);
      expect(host.value()).toBe('overview');
      expect(selected()).toEqual(['overview']);
    });

    it('painéis: role, aria-labelledby, hidden e aria-controls só quando o painel existe', async () => {
      const [overview, activity, settings] = panels();
      for (const panel of panels()) {
        expect(panel.getAttribute('role')).toBe('tabpanel');
        expect(panel.getAttribute('tabindex')).toBe('0');
        expect(panel.id).toMatch(/^kw-tab-panel-\d+$/);
      }
      expect(overview.getAttribute('aria-labelledby')).toBe(tabs[0].id);
      expect(activity.getAttribute('aria-labelledby')).toBe(tabs[1].id);
      expect(settings.getAttribute('aria-labelledby')).toBe(tabs[2].id);

      expect(overview.hidden).toBe(false);
      expect(activity.hidden).toBe(true);
      expect(settings.hidden).toBe(true);

      expect(tabs[0].getAttribute('aria-controls')).toBe(overview.id);
      expect(tabs[1].getAttribute('aria-controls')).toBe(activity.id);
      expect(tabs[2].getAttribute('aria-controls')).toBe(settings.id);
      expect(tabs[3].hasAttribute('aria-controls')).toBe(false);

      host.value.set('activity');
      await fixture.whenStable();
      expect(overview.hidden).toBe(true);
      expect(activity.hidden).toBe(false);

      host.showSettingsPanel.set(false);
      await fixture.whenStable();
      expect(tabs[2].hasAttribute('aria-controls')).toBe(false);
    });

    it('a classe do consumidor convive com kw-tab e kw-tab--active', async () => {
      expect(tabs[0].classList).toContain('extra');
      expect(tabs[0].classList).toContain('kw-tab');
      expect(tabs[0].classList).toContain('kw-tab--active');
      expect(tabs[1].classList).not.toContain('kw-tab--active');

      host.value.set('activity');
      await fixture.whenStable();
      expect(tabs[0].classList).toContain('extra');
      expect(tabs[0].classList).not.toContain('kw-tab--active');
      expect(tabs[1].classList).toContain('kw-tab--active');
    });
  });

  describe('modo navegação', () => {
    let fixture: ComponentFixture<NavHost>;
    let host: NavHost;
    let nav: HTMLElement;
    let links: HTMLAnchorElement[];

    beforeEach(async () => {
      fixture = TestBed.createComponent(NavHost);
      host = fixture.componentInstance;
      await fixture.whenStable();
      const root: HTMLElement = fixture.nativeElement;
      nav = root.querySelector('nav')!;
      links = Array.from(root.querySelectorAll<HTMLAnchorElement>('a[kw-tab]'));
    });

    it('sem role no host, aria-label na nav e aria-current no link ativo', async () => {
      expect(nav.hasAttribute('role')).toBe(false);
      expect(nav.hasAttribute('aria-orientation')).toBe(false);
      expect(nav.getAttribute('aria-label')).toBe('Seções');

      expect(links[0].getAttribute('aria-current')).toBe('page');
      expect(links[1].hasAttribute('aria-current')).toBe(false);

      host.active.set('b');
      await fixture.whenStable();
      expect(links[0].hasAttribute('aria-current')).toBe(false);
      expect(links[1].getAttribute('aria-current')).toBe('page');
    });

    it('links sem role, sem aria-selected e sem tabindex alterado', () => {
      for (const link of links) {
        expect(link.hasAttribute('role')).toBe(false);
        expect(link.hasAttribute('aria-selected')).toBe(false);
        expect(link.hasAttribute('tabindex')).toBe(false);
        expect(link.hasAttribute('type')).toBe(false);
      }
    });

    it('as setas não são tratadas', () => {
      links[0].focus();
      const event = press(links[0], 'ArrowRight');
      expect(event.defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(links[0]);
    });

    it('a classe do consumidor convive com kw-tab e kw-tab--active', () => {
      expect(links[0].classList).toContain('extra');
      expect(links[0].classList).toContain('kw-tab');
      expect(links[0].classList).toContain('kw-tab--active');
      expect(links[1].classList).not.toContain('kw-tab--active');
    });
  });
});
