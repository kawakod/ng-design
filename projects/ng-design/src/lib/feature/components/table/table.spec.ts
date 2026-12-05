import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwTable } from './table';
import { KwTableContainer } from './table-container';

@Component({
  selector: 'kw-test-table-host',
  imports: [KwTable],
  template: `
    <table kw-table [dense]="dense()">
      <tbody>
        <tr>
          <td>A</td>
        </tr>
      </tbody>
    </table>
  `,
})
class TableHost {
  readonly dense = signal(false);
}

@Component({
  selector: 'kw-test-container-host',
  imports: [KwTable, KwTableContainer],
  template: `
    <kw-table-container>
      <table kw-table>
        <tbody>
          <tr>
            <td>A</td>
          </tr>
        </tbody>
      </table>
      <div kw-table-footer>1 empresa</div>
    </kw-table-container>
  `,
})
class ContainerHost {}

@Component({
  selector: 'kw-test-no-footer-host',
  imports: [KwTable, KwTableContainer],
  template: `
    <kw-table-container>
      <table kw-table>
        <tbody>
          <tr>
            <td>A</td>
          </tr>
        </tbody>
      </table>
    </kw-table-container>
  `,
})
class NoFooterHost {}

@Component({
  selector: 'kw-test-caption-host',
  imports: [KwTable, KwTableContainer],
  template: `
    <kw-table-container>
      <table kw-table>
        <caption>
          Empresas
        </caption>
        <tbody>
          <tr>
            <td>A</td>
          </tr>
        </tbody>
      </table>
    </kw-table-container>
  `,
})
class CaptionHost {}

@Component({
  selector: 'kw-test-caption-id-host',
  imports: [KwTable, KwTableContainer],
  template: `
    <kw-table-container>
      <table kw-table>
        <caption id="minha-legenda">
          Empresas
        </caption>
        <tbody>
          <tr>
            <td>A</td>
          </tr>
        </tbody>
      </table>
    </kw-table-container>
  `,
})
class CaptionIdHost {}

@Component({
  selector: 'kw-test-label-host',
  imports: [KwTable, KwTableContainer],
  template: `
    <kw-table-container>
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
class LabelHost {}

@Component({
  selector: 'kw-test-unnamed-host',
  imports: [KwTable, KwTableContainer],
  template: `
    <kw-table-container>
      <table kw-table>
        <tbody>
          <tr>
            <td>A</td>
          </tr>
        </tbody>
      </table>
    </kw-table-container>
  `,
})
class UnnamedHost {}

/** `ResizeObserver` falso: o jsdom não o implementa e o teste precisa disparar o callback. */
class FakeResizeObserver {
  static readonly instances: FakeResizeObserver[] = [];

  readonly observed: Element[] = [];
  disconnected = false;

  constructor(private readonly callback: ResizeObserverCallback) {
    FakeResizeObserver.instances.push(this);
  }

  observe(element: Element): void {
    this.observed.push(element);
  }

  unobserve(): void {
    // Sem uso nos testes.
  }

  disconnect(): void {
    this.disconnected = true;
  }

  resize(width: number, height: number): void {
    const entry = { contentRect: { width, height } } as ResizeObserverEntry;
    this.callback([entry], this as unknown as ResizeObserver);
  }
}

describe('KwTable', () => {
  it('é uma TABLE com a classe kw-table e alterna dense pelo signal', async () => {
    const fixture = TestBed.createComponent(TableHost);
    await fixture.whenStable();
    const table: HTMLElement = fixture.nativeElement.querySelector('table');

    expect(table.tagName).toBe('TABLE');
    expect(table.classList.contains('kw-table')).toBe(true);
    expect(table.classList.contains('kw-table--dense')).toBe(false);

    fixture.componentInstance.dense.set(true);
    await fixture.whenStable();
    expect(table.classList.contains('kw-table--dense')).toBe(true);

    fixture.componentInstance.dense.set(false);
    await fixture.whenStable();
    expect(table.classList.contains('kw-table--dense')).toBe(false);
  });
});

describe('KwTableContainer', () => {
  let fixture: ComponentFixture<unknown>;

  const create = async <T>(type: new () => T): Promise<T> => {
    const created = TestBed.createComponent(type);
    fixture = created;
    await fixture.whenStable();
    return created.componentInstance;
  };

  const scrollArea = (): HTMLElement =>
    fixture.nativeElement.querySelector('.kw-table-container__scroll');

  const observer = (): FakeResizeObserver => FakeResizeObserver.instances[0];

  /** Simula o layout: o jsdom devolve 0 em `scrollWidth` e `clientWidth`. */
  const setWidths = async (scrollWidth: number, clientWidth: number): Promise<void> => {
    Object.defineProperty(scrollArea(), 'scrollWidth', { configurable: true, value: scrollWidth });
    Object.defineProperty(scrollArea(), 'clientWidth', { configurable: true, value: clientWidth });
    observer().resize(clientWidth, 100);
    await fixture.whenStable();
  };

  beforeEach(() => {
    FakeResizeObserver.instances.length = 0;
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('projeta a tabela na área de rolagem e o rodapé no slot', async () => {
    await create(ContainerHost);

    expect(scrollArea().querySelector('table')).not.toBeNull();
    const footer = fixture.nativeElement.querySelector('.kw-table-container__footer');
    expect(footer.textContent).toContain('1 empresa');
  });

  it('sem rodapé, o __footer fica sem nós filhos (garante o :empty)', async () => {
    await create(NoFooterHost);

    const footer = fixture.nativeElement.querySelector('.kw-table-container__footer');
    expect(footer.childNodes.length).toBe(0);
  });

  it('sem overflow, a área não recebe tabindex, role nem nome', async () => {
    await create(CaptionHost);
    await setWidths(500, 500);

    for (const attr of ['tabindex', 'role', 'aria-labelledby', 'aria-label']) {
      expect(scrollArea().hasAttribute(attr)).toBe(false);
    }
  });

  it('com overflow e caption sem id, gera o id e aponta o aria-labelledby para ele', async () => {
    await create(CaptionHost);
    await setWidths(900, 400);

    const caption = fixture.nativeElement.querySelector('caption');
    expect(caption.id).toMatch(/^kw-table-caption-\d+$/);
    expect(scrollArea().getAttribute('tabindex')).toBe('0');
    expect(scrollArea().getAttribute('role')).toBe('region');
    expect(scrollArea().getAttribute('aria-labelledby')).toBe(caption.id);
  });

  it('com overflow e caption com id, mantém o id do consumidor', async () => {
    await create(CaptionIdHost);
    await setWidths(900, 400);

    expect(fixture.nativeElement.querySelector('caption').id).toBe('minha-legenda');
    expect(scrollArea().getAttribute('aria-labelledby')).toBe('minha-legenda');
  });

  it('com overflow e aria-label na tabela, copia o aria-label para a área', async () => {
    await create(LabelHost);
    await setWidths(900, 400);

    expect(scrollArea().getAttribute('aria-label')).toBe('Empresas');
    expect(scrollArea().getAttribute('role')).toBe('region');
    expect(scrollArea().hasAttribute('aria-labelledby')).toBe(false);
  });

  it('com overflow e sem nome, fica focável sem role e avisa uma única vez', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await create(UnnamedHost);
    await setWidths(900, 400);

    expect(scrollArea().getAttribute('tabindex')).toBe('0');
    expect(scrollArea().hasAttribute('role')).toBe(false);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('[KwTableContainer]');

    await setWidths(1000, 400);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('remove os atributos quando o overflow some', async () => {
    await create(CaptionHost);
    await setWidths(900, 400);
    expect(scrollArea().getAttribute('tabindex')).toBe('0');

    await setWidths(400, 400);

    for (const attr of ['tabindex', 'role', 'aria-labelledby', 'aria-label']) {
      expect(scrollArea().hasAttribute(attr)).toBe(false);
    }
  });

  it('observa a área e a tabela e desconecta ao destruir', async () => {
    await create(CaptionHost);

    expect(observer().observed).toEqual([
      scrollArea(),
      fixture.nativeElement.querySelector('table'),
    ]);
    expect(observer().disconnected).toBe(false);

    fixture.destroy();
    expect(observer().disconnected).toBe(true);
  });
});
