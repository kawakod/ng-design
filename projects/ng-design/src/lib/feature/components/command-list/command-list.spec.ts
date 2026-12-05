import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwCommandList } from './command-list';
import { KwCommandGroup, KwCommandItem } from './types/command-item';

@Component({
  selector: 'kw-test-command-list-host',
  imports: [KwCommandList],
  template: `
    <kw-command-list
      [groups]="groups()"
      [label]="label()"
      [loading]="loading()"
      loadingLabel="Buscando"
      emptyText="Sem resultados"
      [(query)]="query"
      (execute)="executed.push($event.id)"
      (keydownTab)="tabs.push($event)"
    />
  `,
})
class CommandListHost {
  readonly groups = signal<KwCommandGroup<number>[]>([
    {
      label: 'Projetos',
      items: [
        { id: 'a', label: 'Alfa', data: 1 },
        { id: 'b', label: 'Beta', data: 2 },
      ],
    },
    { label: 'Tarefas', items: [{ id: 'c', label: 'Gama', data: 3 }] },
  ]);
  readonly label = signal<string | undefined>('Buscar');
  readonly loading = signal(false);
  readonly query = signal('');
  readonly executed: string[] = [];
  readonly tabs: KeyboardEvent[] = [];
}

@Component({
  selector: 'kw-test-command-list-pair-host',
  imports: [KwCommandList],
  template: `
    <kw-command-list label="Um" [groups]="groups" />
    <kw-command-list label="Dois" [groups]="groups" />
  `,
})
class PairHost {
  readonly groups: KwCommandGroup<number>[] = [
    { label: 'Mesmo', items: [{ id: 'x', label: 'X', data: 1 }] },
    { label: 'Mesmo', items: [{ id: 'y', label: 'Y', data: 2 }] },
  ];
}

describe('KwCommandList', () => {
  let fixture: ComponentFixture<CommandListHost>;
  let host: CommandListHost;
  let root: HTMLElement;

  const input = () => root.querySelector<HTMLInputElement>('input')!;
  const listbox = () => root.querySelector<HTMLElement>('[role="listbox"]')!;
  const options = () => Array.from(root.querySelectorAll<HTMLElement>('[role="option"]'));
  const press = async (key: string) => {
    input().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    await fixture.whenStable();
  };
  const activeId = () => input().getAttribute('aria-activedescendant');

  beforeEach(async () => {
    fixture = TestBed.createComponent(CommandListHost);
    host = fixture.componentInstance;
    root = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('expõe o padrão combobox ligado ao listbox e ao primeiro item', async () => {
    expect(input().getAttribute('role')).toBe('combobox');
    expect(input().getAttribute('aria-controls')).toBe(listbox().id);
    expect(activeId()).toBe(options()[0].id);
    expect(input().getAttribute('aria-expanded')).toBe('true');

    host.groups.set([]);
    await fixture.whenStable();

    expect(input().getAttribute('aria-expanded')).toBe('false');
    expect(activeId()).toBeNull();
  });

  it('move o ativo com setas, Home e End, sem dar a volta', async () => {
    await press('ArrowUp');
    expect(activeId()).toBe(options()[0].id);

    await press('ArrowDown');
    expect(activeId()).toBe(options()[1].id);
    expect(options()[1].getAttribute('aria-selected')).toBe('true');

    await press('End');
    expect(activeId()).toBe(options()[2].id);

    await press('ArrowDown');
    expect(activeId()).toBe(options()[2].id);

    await press('Home');
    expect(activeId()).toBe(options()[0].id);
  });

  it('Enter e clique emitem execute', async () => {
    await press('ArrowDown');
    await press('Enter');
    expect(host.executed).toEqual(['b']);

    options()[2].click();
    await fixture.whenStable();
    expect(host.executed).toEqual(['b', 'c']);
  });

  it('Tab emite keydownTab e não é cancelado', async () => {
    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    input().dispatchEvent(event);

    expect(host.tabs.length).toBe(1);
    expect(event.defaultPrevented).toBe(false);
  });

  it('digitar atualiza [(query)] e trocar groups volta o ativo ao primeiro', async () => {
    input().value = 'al';
    input().dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    expect(host.query()).toBe('al');

    await press('End');
    expect(activeId()).toBe(options()[2].id);

    host.groups.set([
      {
        label: 'Novo',
        items: [
          { id: 'n', label: 'N1', data: 1 },
          { id: 'm', label: 'N2', data: 2 },
        ],
      },
    ]);
    await fixture.whenStable();
    expect(activeId()).toBe(options()[0].id);
  });

  it('com query e sem opções, o status mostra emptyText e o listbox só tem group/option', async () => {
    host.query.set('zzz');
    host.groups.set([]);
    await fixture.whenStable();

    const status = root.querySelector('[role="status"].kw-command-list__status')!;
    expect(status.textContent?.trim()).toBe('Sem resultados');
    expect(listbox().contains(status)).toBe(false);
    expect(listbox().children.length).toBe(0);
  });

  it('o status existe e fica vazio quando há opções', async () => {
    const status = root.querySelector('.kw-command-list__status')!;

    expect(status.getAttribute('role')).toBe('status');
    expect(status.textContent?.trim()).toBe('');
    Array.from(listbox().children).forEach((child) =>
      expect(child.getAttribute('role')).toBe('group'),
    );
  });

  it('com loading, o listbox tem aria-busy e o spinner tem o loadingLabel', async () => {
    host.loading.set(true);
    await fixture.whenStable();

    expect(listbox().getAttribute('aria-busy')).toBe('true');
    expect(root.querySelector('kw-spinner')!.textContent).toContain('Buscando');

    host.loading.set(false);
    await fixture.whenStable();
    expect(listbox().hasAttribute('aria-busy')).toBe(false);
  });

  it('o highlight gera <mark> com o trecho e não interpreta HTML', async () => {
    const item: KwCommandItem<number> = {
      id: 'h',
      label: 'a <b>bold</b> test',
      highlight: '<b>',
      data: 1,
    };
    host.groups.set([{ label: 'G', items: [item] }]);
    await fixture.whenStable();

    const mark = root.querySelector('mark')!;
    expect(mark.textContent).toBe('<b>');
    expect(root.querySelector('.kw-command-list__label b')).toBeNull();
  });

  it('renderiza dois grupos com o mesmo rótulo sem erro', async () => {
    const pair = TestBed.createComponent(PairHost);
    await pair.whenStable();

    const labels = pair.nativeElement.querySelectorAll('.kw-command-list__group-label');
    expect(labels.length).toBe(4);
  });

  it('sem label, avisa uma vez em dev', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    host.label.set(undefined);
    await fixture.whenStable();
    host.groups.set([]);
    await fixture.whenStable();

    const calls = warn.mock.calls.filter((call) => String(call[0]).includes('[KwCommandList]'));
    expect(calls.length).toBe(1);
    warn.mockRestore();
  });

  it('gera ids kw-command-list-N-* distintos entre instâncias', async () => {
    const pair = TestBed.createComponent(PairHost);
    await pair.whenStable();

    const lists = Array.from(
      pair.nativeElement.querySelectorAll('[role="listbox"]') as NodeListOf<HTMLElement>,
    );
    expect(lists[0].id).toMatch(/^kw-command-list-\d+-listbox$/);
    expect(lists[1].id).toMatch(/^kw-command-list-\d+-listbox$/);
    expect(lists[0].id).not.toBe(lists[1].id);
    expect(pair.nativeElement.querySelector('[role="option"]').id).toMatch(
      /^kw-command-list-\d+-option-0$/,
    );
  });
});
