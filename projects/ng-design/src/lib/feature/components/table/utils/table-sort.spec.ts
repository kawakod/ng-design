import { kwSortRows } from './table-sort';

interface Row {
  readonly id: number;
  readonly name?: string | null;
  readonly value?: number | null;
  readonly date?: Date | null;
  readonly active?: boolean;
}

describe('kwSortRows', () => {
  const ids = (rows: readonly Row[]): number[] => rows.map((row) => row.id);

  it('sem sort devolve uma cópia na ordem original', () => {
    const rows: Row[] = [{ id: 2 }, { id: 1 }];

    const result = kwSortRows(rows, null);

    expect(result).toEqual(rows);
    expect(result).not.toBe(rows);
  });

  it('ordena strings ignorando acento e caixa, e números dentro do texto pelo valor', () => {
    const rows: Row[] = [
      { id: 1, name: 'item 10' },
      { id: 2, name: 'Érica' },
      { id: 3, name: 'item 2' },
      { id: 4, name: 'bruno' },
      { id: 5, name: 'Ana' },
    ];

    expect(ids(kwSortRows(rows, { active: 'name', direction: 'asc' }))).toEqual([5, 4, 2, 3, 1]);
    expect(ids(kwSortRows(rows, { active: 'name', direction: 'desc' }))).toEqual([1, 3, 2, 4, 5]);
  });

  it('ordena números pelo valor, não como texto', () => {
    const rows: Row[] = [
      { id: 1, value: 10 },
      { id: 2, value: -3 },
      { id: 3, value: 2 },
    ];

    expect(ids(kwSortRows(rows, { active: 'value', direction: 'asc' }))).toEqual([2, 3, 1]);
    expect(ids(kwSortRows(rows, { active: 'value', direction: 'desc' }))).toEqual([1, 3, 2]);
  });

  it('ordena datas e booleanos', () => {
    const rows: Row[] = [
      { id: 1, date: new Date('2024-05-01'), active: true },
      { id: 2, date: new Date('2023-01-15'), active: false },
      { id: 3, date: new Date('2024-01-01'), active: true },
    ];

    expect(ids(kwSortRows(rows, { active: 'date', direction: 'asc' }))).toEqual([2, 3, 1]);
    expect(ids(kwSortRows(rows, { active: 'date', direction: 'desc' }))).toEqual([1, 3, 2]);
    expect(ids(kwSortRows(rows, { active: 'active', direction: 'asc' }))).toEqual([2, 1, 3]);
  });

  it('deixa null e undefined por último nos dois sentidos', () => {
    const rows: Row[] = [
      { id: 1, value: null },
      { id: 2, value: 5 },
      { id: 3 },
      { id: 4, value: 1 },
      { id: 5, value: Number.NaN },
    ];

    expect(ids(kwSortRows(rows, { active: 'value', direction: 'asc' }))).toEqual([4, 2, 1, 3, 5]);
    expect(ids(kwSortRows(rows, { active: 'value', direction: 'desc' }))).toEqual([2, 4, 1, 3, 5]);
  });

  it('é estável: empates mantêm a ordem original nos dois sentidos', () => {
    const rows: Row[] = [
      { id: 1, name: 'b' },
      { id: 2, name: 'a' },
      { id: 3, name: 'B' },
      { id: 4, name: 'a' },
    ];

    expect(ids(kwSortRows(rows, { active: 'name', direction: 'asc' }))).toEqual([2, 4, 1, 3]);
    expect(ids(kwSortRows(rows, { active: 'name', direction: 'desc' }))).toEqual([1, 3, 2, 4]);
  });

  it('não muta o array original', () => {
    const rows: Row[] = [
      { id: 3, value: 3 },
      { id: 1, value: 1 },
      { id: 2, value: 2 },
    ];
    const snapshot = [...rows];

    kwSortRows(rows, { active: 'value', direction: 'asc' });

    expect(rows).toEqual(snapshot);
  });

  it('usa o accessor para ler valores aninhados ou calculados', () => {
    const rows = [
      { id: 1, address: { city: 'Recife' } },
      { id: 2, address: { city: 'Belém' } },
      { id: 3, address: { city: 'Manaus' } },
    ];
    const accessor = vi.fn((row: (typeof rows)[number], key: string) =>
      key === 'city' ? row.address.city : null,
    );

    const result = kwSortRows(rows, { active: 'city', direction: 'asc' }, accessor);

    expect(result.map((row) => row.id)).toEqual([2, 3, 1]);
    expect(accessor).toHaveBeenCalledWith(rows[0], 'city');
  });
});
