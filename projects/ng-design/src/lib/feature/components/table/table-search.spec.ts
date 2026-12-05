import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwTable } from './table';
import { KwTableContainer } from './table-container';

@Component({
  selector: 'kw-test-search-host',
  imports: [KwTable, KwTableContainer],
  template: `
    <kw-table-container
      [searchable]="searchable()"
      searchLabel="Buscar empresas"
      [searchPlaceholder]="placeholder()"
      [searchDebounce]="debounce()"
      (search)="terms.push($event)"
    >
      <table kw-table aria-label="Empresas">
        <tbody>
          <tr>
            <td>A</td>
          </tr>
        </tbody>
      </table>
    </kw-table-container>
  `,
})
class SearchHost {
  readonly searchable = signal(true);
  readonly placeholder = signal<string | undefined>(undefined);
  readonly debounce = signal(300);
  readonly terms: string[] = [];
}

@Component({
  selector: 'kw-test-toolbar-slot-host',
  imports: [KwTable, KwTableContainer],
  template: `
    <kw-table-container>
      <div kw-table-toolbar><button type="button">Exportar</button></div>
      <table kw-table aria-label="Empresas">
        <tbody>
          <tr>
            <td>A</td>
          </tr>
        </tbody>
      </table>
    </kw-table-container>
  `,
})
class ToolbarSlotHost {}

describe('KwTableContainer: busca', () => {
  let fixture: ComponentFixture<SearchHost>;
  let host: SearchHost;

  const toolbar = (): HTMLElement =>
    fixture.nativeElement.querySelector('.kw-table-container__toolbar');

  const field = (): HTMLInputElement =>
    fixture.nativeElement.querySelector('.kw-table-container__toolbar input');

  const type = (value: string): void => {
    field().value = value;
    field().dispatchEvent(new Event('input', { bubbles: true }));
  };

  const press = (key: string): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    field().dispatchEvent(event);
    return event;
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(SearchHost);
    host = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('mostra um input type="search" com nome acessível pelo label', () => {
    const input = field();
    const label = fixture.nativeElement.querySelector(
      `label[for="${input.id}"]`,
    ) as HTMLLabelElement;

    expect(input.getAttribute('type')).toBe('search');
    expect(input.classList).toContain('kw-input');
    expect(input.id).toMatch(/^kw-table-search-\d+$/);
    expect(label.textContent?.trim()).toBe('Buscar empresas');
    expect(input.labels?.[0]).toBe(label);
    expect(input.getAttribute('placeholder')).toBe('Buscar empresas');
  });

  it('usa o searchPlaceholder quando informado', async () => {
    host.placeholder.set('Nome ou cidade');
    await fixture.whenStable();

    expect(field().getAttribute('placeholder')).toBe('Nome ou cidade');
  });

  it('emite o termo sem espaços só depois do debounce', () => {
    vi.useFakeTimers();

    type('  alp');
    vi.advanceTimersByTime(200);
    type('  alpha ');
    vi.advanceTimersByTime(299);
    expect(host.terms).toEqual([]);

    vi.advanceTimersByTime(1);
    expect(host.terms).toEqual(['alpha']);
  });

  it('respeita o searchDebounce', async () => {
    host.debounce.set(1000);
    await fixture.whenStable();
    vi.useFakeTimers();

    type('beta');
    vi.advanceTimersByTime(999);
    expect(host.terms).toEqual([]);

    vi.advanceTimersByTime(1);
    expect(host.terms).toEqual(['beta']);
  });

  it('com Enter emite na hora, sem submit, e cancela o timer pendente', () => {
    vi.useFakeTimers();

    type('gamma');
    const event = press('Enter');

    expect(host.terms).toEqual(['gamma']);
    expect(event.defaultPrevented).toBe(true);

    vi.advanceTimersByTime(300);
    expect(host.terms).toEqual(['gamma']);
  });

  it('com Esc e texto, limpa o campo e emite vazio na hora', () => {
    vi.useFakeTimers();

    type('delta');
    vi.advanceTimersByTime(300);
    type('delta x');
    const event = press('Escape');

    expect(field().value).toBe('');
    expect(host.terms).toEqual(['delta', '']);
    expect(event.defaultPrevented).toBe(true);

    vi.advanceTimersByTime(300);
    expect(host.terms).toEqual(['delta', '']);
  });

  it('com Esc e campo vazio, não consome a tecla nem emite', () => {
    const event = press('Escape');

    expect(event.defaultPrevented).toBe(false);
    expect(host.terms).toEqual([]);
  });

  it('ao esvaziar o campo, emite vazio na hora', () => {
    vi.useFakeTimers();

    type('omega');
    press('Enter');
    type('');

    expect(host.terms).toEqual(['omega', '']);
  });

  it('não emite de novo o mesmo termo', () => {
    vi.useFakeTimers();

    type('alpha');
    vi.advanceTimersByTime(300);
    type('alpha ');
    vi.advanceTimersByTime(300);
    press('Enter');
    type('');
    press('Escape');

    expect(host.terms).toEqual(['alpha', '']);
  });

  it('limpa o timer ao destruir', () => {
    vi.useFakeTimers();

    type('alpha');
    fixture.destroy();
    vi.advanceTimersByTime(300);

    expect(host.terms).toEqual([]);
  });

  it('sem searchable, a barra superior fica sem conteúdo (garante o :empty)', async () => {
    host.searchable.set(false);
    await fixture.whenStable();

    expect(field()).toBeNull();
    expect(toolbar().children.length).toBe(0);
    expect(toolbar().matches(':empty')).toBe(true);
  });
});

describe('KwTableContainer: slot [kw-table-toolbar]', () => {
  it('projeta as ações na barra superior, sem campo de busca', async () => {
    const fixture = TestBed.createComponent(ToolbarSlotHost);
    await fixture.whenStable();
    const toolbar: HTMLElement = fixture.nativeElement.querySelector(
      '.kw-table-container__toolbar',
    );

    expect(toolbar.querySelector('[kw-table-toolbar] button')?.textContent).toContain('Exportar');
    expect(toolbar.querySelector('input')).toBeNull();
    expect(toolbar.matches(':empty')).toBe(false);
  });
});
