import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwSortHeader } from './sort-header';
import { KwTable } from './table';
import { KwTableSort } from './types/table.types';

@Component({
  selector: 'kw-test-sort-host',
  imports: [KwTable, KwSortHeader],
  template: `
    <table kw-table [(sort)]="sort" (sortChange)="changes.push($event)">
      <thead>
        <tr>
          <th scope="col" kwSortHeader="name">Nome</th>
          <th scope="col" kwSortHeader="city">Cidade</th>
          <th scope="col">Ações</th>
        </tr>
      </thead>
    </table>
  `,
})
class SortHost {
  readonly sort = signal<KwTableSort | null>(null);
  readonly changes: (KwTableSort | null)[] = [];
}

@Component({
  selector: 'kw-test-orphan-sort-host',
  imports: [KwSortHeader],
  template: `
    <table>
      <thead>
        <tr>
          <th kwSortHeader="name">Nome</th>
        </tr>
      </thead>
    </table>
  `,
})
class OrphanSortHost {}

describe('KwSortHeader', () => {
  let fixture: ComponentFixture<SortHost>;
  let host: SortHost;

  const header = (key: string): HTMLTableCellElement =>
    fixture.nativeElement.querySelector(`th[kwSortHeader="${key}"]`);

  const button = (key: string): HTMLButtonElement =>
    header(key).querySelector('button.kw-sort-header__button') as HTMLButtonElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(SortHost);
    host = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('renderiza um botão type="button" com o rótulo e um ícone decorativo', () => {
    const el = button('name');

    expect(el.getAttribute('type')).toBe('button');
    expect(el.textContent?.trim()).toBe('Nome');
    expect(el.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(header('name').classList).toContain('kw-sort-header');
  });

  it('sem ordem, nenhum th tem aria-sort', () => {
    for (const th of fixture.nativeElement.querySelectorAll('th')) {
      expect((th as HTMLElement).hasAttribute('aria-sort')).toBe(false);
    }
  });

  it('cicla crescente, decrescente e sem ordem a cada clique', async () => {
    button('name').click();
    await fixture.whenStable();
    expect(host.sort()).toEqual({ active: 'name', direction: 'asc' });
    expect(header('name').getAttribute('aria-sort')).toBe('ascending');
    expect(header('name').classList).toContain('kw-sort-header--asc');

    button('name').click();
    await fixture.whenStable();
    expect(host.sort()).toEqual({ active: 'name', direction: 'desc' });
    expect(header('name').getAttribute('aria-sort')).toBe('descending');
    expect(header('name').classList).toContain('kw-sort-header--desc');

    button('name').click();
    await fixture.whenStable();
    expect(host.sort()).toBeNull();
    expect(header('name').hasAttribute('aria-sort')).toBe(false);
    expect(header('name').classList).not.toContain('kw-sort-header--desc');

    expect(host.changes).toEqual([
      { active: 'name', direction: 'asc' },
      { active: 'name', direction: 'desc' },
      null,
    ]);
  });

  it('só a coluna ativa tem aria-sort, e outra coluna recomeça em crescente', async () => {
    button('name').click();
    button('name').click();
    await fixture.whenStable();

    button('city').click();
    await fixture.whenStable();

    expect(host.sort()).toEqual({ active: 'city', direction: 'asc' });
    expect(header('city').getAttribute('aria-sort')).toBe('ascending');
    expect(header('name').hasAttribute('aria-sort')).toBe(false);
    expect(fixture.nativeElement.querySelectorAll('th[aria-sort]').length).toBe(1);
  });

  it('[(sort)] vindo do app atualiza o cabeçalho', async () => {
    host.sort.set({ active: 'city', direction: 'desc' });
    await fixture.whenStable();

    expect(header('city').getAttribute('aria-sort')).toBe('descending');
    expect(header('name').hasAttribute('aria-sort')).toBe(false);

    button('city').click();
    await fixture.whenStable();
    expect(host.sort()).toBeNull();

    host.sort.set(null);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('th[aria-sort]').length).toBe(0);
  });

  it('fora de um <table kw-table>, falha com mensagem clara', () => {
    expect(() => TestBed.createComponent(OrphanSortHost)).toThrowError(/\[KwSortHeader\]/);
  });
});
