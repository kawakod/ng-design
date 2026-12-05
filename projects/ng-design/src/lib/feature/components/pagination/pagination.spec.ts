import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwPagination } from './pagination';

@Component({
  selector: 'kw-test-pagination-host',
  imports: [KwPagination],
  template: `
    <kw-pagination
      [(page)]="page"
      [total]="total()"
      [pageSize]="pageSize()"
      [pageLabel]="pageLabel()"
      [previousLabel]="previousLabel()"
      [nextLabel]="nextLabel()"
    />
  `,
})
class PaginationHost {
  readonly page = signal(1);
  readonly total = signal(100);
  readonly pageSize = signal(10);
  readonly pageLabel = signal('Página');
  readonly previousLabel = signal('Página anterior');
  readonly nextLabel = signal('Próxima página');
}

@Component({
  selector: 'kw-test-pagination-static-host',
  imports: [KwPagination],
  template: `<kw-pagination total="57" />`,
})
class StaticHost {}

describe('KwPagination', () => {
  let fixture: ComponentFixture<PaginationHost>;
  let host: PaginationHost;
  let root: HTMLElement;

  const buttons = () => Array.from(root.querySelectorAll<HTMLButtonElement>('button'));
  const previous = () => buttons()[0];
  const next = () => buttons()[buttons().length - 1];
  const pageButton = (n: number) =>
    buttons().find(
      (b) =>
        b.classList.contains('kw-pagination__page') && b.textContent?.trim().endsWith(String(n)),
    )!;

  beforeEach(async () => {
    fixture = TestBed.createComponent(PaginationHost);
    host = fixture.componentInstance;
    root = fixture.nativeElement;
    document.body.appendChild(root);
    await fixture.whenStable();
  });

  afterEach(() => root.remove());

  it('não renderiza nada com total menor ou igual a pageSize', async () => {
    host.total.set(10);
    await fixture.whenStable();

    expect(root.querySelector('nav')).toBeNull();
    expect(buttons().length).toBe(0);
  });

  it('renderiza o nav, marca a página atual e nomeia o número pelo texto', async () => {
    host.page.set(3);
    await fixture.whenStable();

    const nav = root.querySelector('nav')!;
    expect(nav.getAttribute('aria-label')).toBe('Paginação');
    const current = pageButton(3);
    expect(current.getAttribute('aria-current')).toBe('page');
    expect(current.hasAttribute('aria-label')).toBe(false);
    expect(current.textContent?.replace(/\s+/g, ' ').trim()).toBe('Página 3');
    expect(pageButton(2).getAttribute('aria-current')).toBeNull();
  });

  it('na primeira página, Anterior usa aria-disabled, sem disabled nativo, e não muda a página', async () => {
    previous().click();
    await fixture.whenStable();

    expect(previous().getAttribute('aria-disabled')).toBe('true');
    expect(previous().hasAttribute('disabled')).toBe(false);
    expect(host.page()).toBe(1);
  });

  it('clicar em Próxima até a última mantém o foco no botão Próxima', async () => {
    next().focus();
    for (let i = 0; i < 12; i++) {
      next().click();
      await fixture.whenStable();
    }

    expect(host.page()).toBe(10);
    expect(next().getAttribute('aria-disabled')).toBe('true');
    expect(document.activeElement).toBe(next());
  });

  it('clicar no número 5 mantém o foco no mesmo nó, que segue mostrando 5', async () => {
    host.page.set(4);
    await fixture.whenStable();

    const five = pageButton(5);
    five.focus();
    five.click();
    await fixture.whenStable();

    expect(host.page()).toBe(5);
    expect(document.activeElement).toBe(five);
    expect(pageButton(5)).toBe(five);
    expect(five.textContent?.trim().endsWith('5')).toBe(true);
    expect(five.getAttribute('aria-current')).toBe('page');
  });

  it('esconde o "…" do leitor de tela', async () => {
    const ellipsis = root.querySelectorAll('.kw-pagination__ellipsis');

    expect(ellipsis.length).toBe(1);
    expect(ellipsis[0].getAttribute('aria-hidden')).toBe('true');
  });

  it('sincroniza [(page)] nos dois sentidos', async () => {
    pageButton(2).click();
    await fixture.whenStable();
    expect(host.page()).toBe(2);

    host.page.set(3);
    await fixture.whenStable();
    expect(pageButton(3).getAttribute('aria-current')).toBe('page');
  });

  it('aceita total estático como atributo', async () => {
    const staticFixture = TestBed.createComponent(StaticHost);
    await staticFixture.whenStable();

    // 57 itens, 10 por página: 6 páginas. Na página 1 aparecem 1, 2, 3 e 6, mais Anterior e Próxima.
    expect(staticFixture.nativeElement.querySelectorAll('button').length).toBe(6);
  });

  it('troca os textos com pageLabel, previousLabel e nextLabel', async () => {
    host.pageLabel.set('Page');
    host.previousLabel.set('Previous page');
    host.nextLabel.set('Next page');
    await fixture.whenStable();

    expect(previous().getAttribute('aria-label')).toBe('Previous page');
    expect(next().getAttribute('aria-label')).toBe('Next page');
    expect(pageButton(1).textContent?.replace(/\s+/g, ' ').trim()).toBe('Page 1');
  });
});
