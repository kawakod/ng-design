import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwNavGroup } from './nav-group';
import { KwNavItem } from './nav-item';

@Component({
  selector: 'kw-test-nav-group-host',
  imports: [KwNavGroup, KwNavItem],
  template: `
    <kw-nav-group
      [label]="label()"
      [collapsible]="collapsible()"
      [compact]="compact()"
      [(expanded)]="expanded"
    >
      <a kw-nav-item href="#a" class="consumer" [active]="active()">Home</a>
      <button kw-nav-item [active]="active()">Tarefas</button>
      <button kw-nav-item type="submit">Enviar</button>
      <button kw-nav-item class="with-count">Avisos<span kw-nav-item-end>12</span></button>
    </kw-nav-group>
  `,
})
class GroupHost {
  readonly label = signal<string | undefined>('Trabalho');
  readonly collapsible = signal(true);
  readonly compact = signal(false);
  readonly expanded = signal(true);
  readonly active = signal(true);
}

@Component({
  selector: 'kw-test-nav-group-pair-host',
  imports: [KwNavGroup],
  template: `
    <kw-nav-group label="Um" />
    <kw-nav-group label="Dois" />
  `,
})
class PairHost {}

describe('KwNavGroup e KwNavItem', () => {
  let fixture: ComponentFixture<GroupHost>;
  let host: GroupHost;
  let root: HTMLElement;

  const header = () => root.querySelector<HTMLButtonElement>('.kw-nav-group__header');
  const items = () => root.querySelector<HTMLElement>('.kw-nav-group__items')!;
  const panel = () => root.querySelector<HTMLElement>('.kw-nav-group__panel')!;

  beforeEach(async () => {
    fixture = TestBed.createComponent(GroupHost);
    host = fixture.componentInstance;
    root = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('com label, o cabeçalho é um botão que alterna [(expanded)] e põe inert no painel fechado', async () => {
    expect(header()!.getAttribute('aria-expanded')).toBe('true');
    expect(header()!.getAttribute('aria-controls')).toBe(items().id);
    expect(panel().hasAttribute('inert')).toBe(false);

    header()!.click();
    await fixture.whenStable();

    expect(host.expanded()).toBe(false);
    expect(header()!.getAttribute('aria-expanded')).toBe('false');
    expect(panel().hasAttribute('inert')).toBe(true);
    expect(root.querySelector('kw-nav-group')!.classList).toContain('kw-nav-group--closed');
  });

  it('os itens ficam em role="group" nomeado pelo rótulo', async () => {
    const label = root.querySelector('.kw-nav-group__label')!;

    expect(items().getAttribute('role')).toBe('group');
    expect(items().getAttribute('aria-labelledby')).toBe(label.id);
    expect(label.textContent).toContain('Trabalho');
  });

  it('com collapsible falso, o rótulo é texto e continua nomeando o grupo', async () => {
    host.collapsible.set(false);
    await fixture.whenStable();

    const heading = root.querySelector('.kw-nav-group__heading')!;
    expect(header()).toBeNull();
    expect(items().getAttribute('aria-labelledby')).toBe(heading.id);
    expect(panel().hasAttribute('inert')).toBe(false);
  });

  it('com compact e label, o grupo usa aria-label', async () => {
    host.compact.set(true);
    await fixture.whenStable();

    expect(items().getAttribute('role')).toBe('group');
    expect(items().getAttribute('aria-label')).toBe('Trabalho');
    expect(items().hasAttribute('aria-labelledby')).toBe(false);
  });

  it('sem label, não há role nem nome', async () => {
    host.label.set(undefined);
    await fixture.whenStable();

    expect(items().hasAttribute('role')).toBe(false);
    expect(items().hasAttribute('aria-label')).toBe(false);
    expect(items().hasAttribute('aria-labelledby')).toBe(false);
  });

  it('dois grupos têm ids diferentes, vindos do KwIdGenerator', async () => {
    const pair = TestBed.createComponent(PairHost);
    await pair.whenStable();

    const ids = Array.from(
      pair.nativeElement.querySelectorAll('.kw-nav-group__items') as NodeListOf<HTMLElement>,
    ).map((el) => el.id);
    expect(ids[0]).toMatch(/^kw-nav-group-\d+-items$/);
    expect(ids[1]).toMatch(/^kw-nav-group-\d+-items$/);
    expect(ids[0]).not.toBe(ids[1]);
  });

  it('aria-current: page no link, true no botão, e type do botão', async () => {
    const link = root.querySelector('a')!;
    const [button, submit] = Array.from(root.querySelectorAll('button[kw-nav-item]'));

    expect(link.getAttribute('aria-current')).toBe('page');
    expect(button.getAttribute('aria-current')).toBe('true');
    expect(button.getAttribute('type')).toBe('button');
    expect(submit.getAttribute('type')).toBe('submit');
    expect(link.hasAttribute('type')).toBe(false);

    host.active.set(false);
    await fixture.whenStable();

    expect(link.hasAttribute('aria-current')).toBe(false);
    expect(button.hasAttribute('aria-current')).toBe(false);
  });

  it('o item dentro de um grupo compacto fica compacto e com o rótulo só para leitor de tela', async () => {
    host.compact.set(true);
    await fixture.whenStable();

    const link = root.querySelector('a')!;
    expect(link.classList).toContain('kw-nav-item--compact');
    expect(link.querySelector('.kw-nav-item__label')!.classList).toContain(
      'kw-nav-item__label--sr',
    );
  });

  it('no compacto, o contador continua no botão (ponto visual, número para leitor de tela)', async () => {
    host.compact.set(true);
    await fixture.whenStable();

    const button = root.querySelector<HTMLElement>('.with-count')!;
    const end = button.querySelector<HTMLElement>('.kw-nav-item__end')!;
    expect(end.textContent).toBe('12');
    expect(getComputedStyle(end).display).not.toBe('none');
  });

  it('a classe do consumidor convive com as do host', async () => {
    const link = root.querySelector('a')!;

    expect(link.classList).toContain('consumer');
    expect(link.classList).toContain('kw-nav-item');
    expect(link.classList).toContain('kw-nav-item--active');
  });
});
