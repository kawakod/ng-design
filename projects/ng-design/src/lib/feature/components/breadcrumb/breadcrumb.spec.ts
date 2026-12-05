import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { KwBreadcrumb } from './breadcrumb';
import { KwBreadcrumbSegment } from './types/breadcrumb-segment';

@Component({
  selector: 'kw-test-empty-route',
  template: '',
})
class EmptyRoute {}

@Component({
  selector: 'kw-test-breadcrumb-host',
  imports: [KwBreadcrumb],
  template: `
    <kw-breadcrumb [segments]="segments()" [label]="label()" [collapsedLabel]="collapsedLabel()" />
  `,
})
class BreadcrumbHost {
  readonly label = signal('Caminho');
  readonly collapsedLabel = signal('Mostrar segmentos ocultos');
  readonly segments = signal<readonly KwBreadcrumbSegment[]>([
    { label: 'Início', route: ['/a', 'b'], queryParams: { x: 1 } },
    { label: 'Projetos', route: '/c' },
    { label: 'Sem rota' },
    {
      label: 'Sprint 12',
      route: '/d',
      menu: [
        { label: 'Sprint 12', route: ['/sprints', 12], current: true },
        { label: 'Sprint 11', route: '/sprints/11', queryParams: { tab: 'board' } },
      ],
    },
  ]);
}

describe('KwBreadcrumb', () => {
  let fixture: ComponentFixture<BreadcrumbHost>;
  let host: BreadcrumbHost;
  let root: HTMLElement;

  const items = (): HTMLLIElement[] =>
    Array.from(root.querySelectorAll<HTMLLIElement>('.kw-breadcrumb__list > li'));

  const collapsed = (): HTMLLIElement | null =>
    root.querySelector<HTMLLIElement>('.kw-breadcrumb__item--collapsed');

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: EmptyRoute }])],
    });
    fixture = TestBed.createComponent(BreadcrumbHost);
    host = fixture.componentInstance;
    await fixture.whenStable();
    root = fixture.nativeElement;
  });

  it('renderiza nav com aria-label e ol; o label troca o texto', async () => {
    const nav = root.querySelector('nav')!;
    expect(nav.getAttribute('aria-label')).toBe('Caminho');
    expect(nav.querySelector('ol')).not.toBeNull();

    host.label.set('Trilha');
    await fixture.whenStable();
    expect(nav.getAttribute('aria-label')).toBe('Trilha');
  });

  it('segmentos com route viram links com href real (comandos e string)', () => {
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('.kw-breadcrumb__link'));
    expect(links.map((link) => link.textContent?.trim())).toEqual(['Início', 'Projetos']);
    expect(links[0].getAttribute('href')).toBe('/a/b?x=1');
    expect(links[1].getAttribute('href')).toBe('/c');
  });

  it('segmento do meio sem route vira texto, sem link nem aria-current', () => {
    const middle = items().find(
      (li) =>
        li.classList.contains('kw-breadcrumb__item--middle') &&
        li.textContent?.includes('Sem rota'),
    )!;
    expect(middle.querySelector('a')).toBeNull();
    const text = middle.querySelector('.kw-breadcrumb__text')!;
    expect(text.hasAttribute('aria-current')).toBe(false);
  });

  it('o último vira span com aria-current="page", sem link, mesmo tendo route', async () => {
    host.segments.set([
      { label: 'Início', route: '/' },
      { label: 'App 42', route: '/apps/42' },
    ]);
    await fixture.whenStable();

    const last = items().at(-1)!;
    expect(last.querySelector('a')).toBeNull();
    const current = last.querySelector('span.kw-breadcrumb__text')!;
    expect(current.getAttribute('aria-current')).toBe('page');
    expect(current.getAttribute('title')).toBe('App 42');
  });

  it('segmento com menu vira botão de menu; o item current tem aria-current e href real', () => {
    const last = items().at(-1)!;
    const trigger = last.querySelector<HTMLButtonElement>('.kw-breadcrumb__trigger')!;
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-current')).toBe('page');

    const menuItems = Array.from(last.querySelectorAll<HTMLAnchorElement>('a[kw-menu-item]'));
    expect(menuItems[0].getAttribute('aria-current')).toBe('page');
    expect(menuItems[0].getAttribute('href')).toBe('/sprints/12');
    expect(menuItems[1].hasAttribute('aria-current')).toBe(false);
    expect(menuItems[1].getAttribute('href')).toBe('/sprints/11?tab=board');
  });

  it('com 2 segmentos não há "…"', async () => {
    host.segments.set([{ label: 'Início', route: '/' }, { label: 'Atual' }]);
    await fixture.whenStable();
    expect(collapsed()).toBeNull();
  });

  it('com 4 segmentos, o "…" lista os 2 do meio, inclusive o sem rota como desabilitado', async () => {
    const li = collapsed()!;
    const trigger = li.querySelector<HTMLButtonElement>('.kw-breadcrumb__trigger')!;
    expect(trigger.getAttribute('aria-label')).toBe('Mostrar segmentos ocultos');

    const hidden = Array.from(li.querySelectorAll<HTMLElement>('[kw-menu-item]'));
    expect(hidden.map((item) => item.textContent?.trim())).toEqual(['Projetos', 'Sem rota']);
    expect(hidden[0].tagName).toBe('A');
    expect(hidden[0].getAttribute('href')).toBe('/c');
    expect(hidden[1].tagName).toBe('BUTTON');
    expect(hidden[1].getAttribute('aria-disabled')).toBe('true');
    expect(hidden[1].hasAttribute('disabled')).toBe(false);

    host.collapsedLabel.set('Show hidden segments');
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-label')).toBe('Show hidden segments');
  });

  it('o menu oculto é nomeado pelo gatilho', () => {
    const li = collapsed()!;
    const trigger = li.querySelector<HTMLButtonElement>('.kw-breadcrumb__trigger')!;
    const menu = li.querySelector<HTMLElement>('[role="menu"]')!;
    expect(trigger.id).not.toBe('');
    expect(menu.getAttribute('aria-labelledby')).toBe(trigger.id);
    expect(menu.hasAttribute('aria-label')).toBe(false);
  });

  it('o clique num link navega pelo roteador', async () => {
    const link = root.querySelector<HTMLAnchorElement>('.kw-breadcrumb__link')!;

    link.dispatchEvent(new MouseEvent('click', { button: 0, bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/a/b?x=1');
  });

  it('não tem o output navigate', () => {
    const breadcrumb = fixture.debugElement.children[0].componentInstance as KwBreadcrumb;
    expect('navigate' in breadcrumb).toBe(false);
  });
});
