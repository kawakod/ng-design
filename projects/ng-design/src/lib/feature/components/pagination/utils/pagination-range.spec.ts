import { kwPaginationRange } from './pagination-range';

describe('kwPaginationRange', () => {
  it('no início, mostra a janela e o vão até a última página', () => {
    expect(kwPaginationRange(1, 100, 1)).toEqual([1, 2, 3, '…', 100]);
  });

  it('no meio, mostra vãos dos dois lados', () => {
    expect(kwPaginationRange(50, 100, 1)).toEqual([1, '…', 49, 50, 51, '…', 100]);
  });

  it('no fim, mostra o vão depois da primeira página', () => {
    expect(kwPaginationRange(100, 100, 1)).toEqual([1, '…', 98, 99, 100]);
  });

  it('com pageCount pequeno, mostra todas as páginas', () => {
    expect(kwPaginationRange(2, 3, 1)).toEqual([1, 2, 3]);
    expect(kwPaginationRange(1, 1, 1)).toEqual([1]);
  });

  it('sem páginas, devolve lista vazia', () => {
    expect(kwPaginationRange(1, 0, 1)).toEqual([]);
  });

  it('com siblings 0, mostra só a atual, a primeira e a última', () => {
    expect(kwPaginationRange(50, 100, 0)).toEqual([1, '…', 50, '…', 100]);
  });

  it('um vão de uma página mostra o número, não "…"', () => {
    expect(kwPaginationRange(4, 10, 1)).toEqual([1, 2, 3, 4, 5, '…', 10]);
    expect(kwPaginationRange(7, 10, 1)).toEqual([1, '…', 6, 7, 8, 9, 10]);
  });

  it('limita a página atual ao intervalo válido', () => {
    expect(kwPaginationRange(0, 100, 1)).toEqual([1, 2, 3, '…', 100]);
    expect(kwPaginationRange(500, 100, 1)).toEqual([1, '…', 98, 99, 100]);
  });
});
