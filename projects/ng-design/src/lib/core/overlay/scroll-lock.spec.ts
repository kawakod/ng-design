import { TestBed } from '@angular/core/testing';

import { KwScrollLock } from './scroll-lock';

describe('KwScrollLock', () => {
  let lock: KwScrollLock;
  let root: HTMLElement;

  const setViewport = (innerWidth: number, clientWidth: number): void => {
    Object.defineProperty(window, 'innerWidth', { value: innerWidth, configurable: true });
    Object.defineProperty(root, 'clientWidth', { value: clientWidth, configurable: true });
  };

  beforeEach(() => {
    lock = TestBed.inject(KwScrollLock);
    root = document.documentElement;
    setViewport(1024, 1024);
  });

  afterEach(() => {
    root.removeAttribute('style');
    delete (root as unknown as Record<string, unknown>)['clientWidth'];
  });

  it('duas travas e uma liberação mantêm a rolagem travada', () => {
    lock.acquire();
    lock.acquire();
    lock.release();

    expect(root.style.overflow).toBe('hidden');
  });

  it('a última liberação restaura o valor inline anterior', () => {
    root.style.overflow = 'scroll';

    lock.acquire();
    lock.acquire();
    expect(root.style.overflow).toBe('hidden');

    lock.release();
    lock.release();
    expect(root.style.overflow).toBe('scroll');
  });

  it('sem valor inline anterior, remove a propriedade ao liberar', () => {
    lock.acquire();
    lock.release();

    expect(root.style.getPropertyValue('overflow')).toBe('');
  });

  it('liberação extra não quebra nem destrava uma trava nova', () => {
    lock.release();
    lock.acquire();
    lock.release();
    lock.release();

    expect(root.style.overflow).toBe('');

    lock.acquire();
    expect(root.style.overflow).toBe('hidden');
    lock.release();
  });

  it('com barra de rolagem, reserva o espaço dela com scrollbar-gutter: stable', () => {
    setViewport(1024, 1009);

    lock.acquire();
    expect(root.style.getPropertyValue('scrollbar-gutter')).toBe('stable');

    lock.release();
    expect(root.style.getPropertyValue('scrollbar-gutter')).toBe('');
  });

  it('sem barra de rolagem, não mexe em scrollbar-gutter', () => {
    setViewport(1024, 1024);

    lock.acquire();
    expect(root.style.getPropertyValue('scrollbar-gutter')).toBe('');
    lock.release();
  });
});
