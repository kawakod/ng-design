import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockInstance, vi } from 'vitest';

import { KwColor } from '../../../core/theme/types/kw-color';
import { KwBadge } from './badge';
import { KwBadgeValue } from './types/badge.types';

@Component({
  selector: 'kw-test-badge-host',
  imports: [KwBadge],
  template: `
    <span class="extra" [kwBadge]="value()" [kwBadgeColor]="color()" [kwBadgeLabel]="label()"
      >Inbox</span
    >
  `,
})
class BadgeHost {
  readonly value = signal<KwBadgeValue>(true);
  readonly color = signal<KwColor>('danger');
  readonly label = signal<string | undefined>(undefined);
}

@Component({
  selector: 'kw-test-badge-max-host',
  imports: [KwBadge],
  template: ` <span [kwBadge]="value()" kwBadgeMax="9">Inbox</span> `,
})
class MaxHost {
  readonly value = signal<KwBadgeValue>(10);
}

@Component({
  selector: 'kw-test-badge-destroy-host',
  imports: [KwBadge],
  template: `
    @if (show()) {
      <span [kwBadge]="3" kwBadgeLabel="3 novas">Inbox</span>
    }
  `,
})
class DestroyHost {
  readonly show = signal(true);
}

@Component({
  selector: 'kw-test-badge-aria-host',
  imports: [KwBadge],
  template: `
    <button [attr.aria-label]="ariaLabel()" [kwBadge]="value()" [kwBadgeLabel]="label()">x</button>
  `,
})
class AriaHost {
  readonly ariaLabel = signal<string | null>('Notificacoes');
  readonly value = signal<KwBadgeValue>(3);
  readonly label = signal<string | undefined>('3 novas');
}

describe('KwBadge', () => {
  describe('visual', () => {
    let fixture: ComponentFixture<BadgeHost>;
    let host: BadgeHost;
    let el: HTMLElement;

    const visual = () => el.querySelector('span.kw-badge') as HTMLElement;
    const srLabel = () => el.querySelector('span.kw-badge__sr-only') as HTMLElement;

    beforeEach(async () => {
      fixture = TestBed.createComponent(BadgeHost);
      host = fixture.componentInstance;
      el = fixture.nativeElement.querySelector('span.extra');
      await fixture.whenStable();
    });

    it('true cria o ponto danger, aria-hidden e sem texto', () => {
      const badge = visual();
      expect(badge.classList).toContain('kw-badge--dot');
      expect(badge.classList).toContain('kw-badge--danger');
      expect(badge.getAttribute('aria-hidden')).toBe('true');
      expect(badge.textContent).toBe('');
      expect(badge.hasAttribute('hidden')).toBe(false);
    });

    it('mostra o número e limita em 99+', async () => {
      host.value.set(3);
      await fixture.whenStable();
      expect(visual().textContent).toBe('3');

      host.value.set(120);
      await fixture.whenStable();
      expect(visual().textContent).toBe('99+');
    });

    it('oculta com false, null, 0, -1 e texto vazio; mostra texto não numérico', async () => {
      for (const value of [false, null, 0, -1, ''] as KwBadgeValue[]) {
        host.value.set(value);
        await fixture.whenStable();
        expect(visual().hasAttribute('hidden')).toBe(true);
      }

      host.value.set('novo');
      await fixture.whenStable();
      expect(visual().hasAttribute('hidden')).toBe(false);
      expect(visual().textContent).toBe('novo');
    });

    it('troca a classe de cor', async () => {
      host.color.set('success');
      await fixture.whenStable();

      expect(visual().classList).toContain('kw-badge--success');
      expect(visual().classList).not.toContain('kw-badge--danger');
    });

    it('rótulo aparece com o badge visível e some quando oculto ou sem texto', async () => {
      expect(srLabel().hasAttribute('hidden')).toBe(true);
      expect(srLabel().textContent).toBe('');

      host.label.set('3 novas');
      host.value.set(3);
      await fixture.whenStable();
      expect(srLabel().textContent).toBe('3 novas');
      expect(srLabel().hasAttribute('hidden')).toBe(false);

      host.value.set(0);
      await fixture.whenStable();
      expect(srLabel().hasAttribute('hidden')).toBe(true);
      expect(srLabel().textContent).toBe('');
    });

    it('os dois span são os últimos filhos, depois do conteúdo', () => {
      expect(el.firstChild?.textContent).toBe('Inbox');
      expect(el.children[el.children.length - 2]).toBe(visual());
      expect(el.lastElementChild).toBe(srLabel());
    });

    it('mantém a classe do consumidor e ganha kw-badge-host', () => {
      expect(el.classList).toContain('extra');
      expect(el.classList).toContain('kw-badge-host');
    });
  });

  it('kwBadgeMax estático em string vira número', async () => {
    const fixture = TestBed.createComponent(MaxHost);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('span.kw-badge').textContent).toBe('9+');
  });

  it('destruir o host remove os dois span', async () => {
    const fixture = TestBed.createComponent(DestroyHost);
    await fixture.whenStable();
    const host = fixture.nativeElement.querySelector('span.kw-badge-host') as HTMLElement;
    expect(host.querySelectorAll('span').length).toBe(2);

    fixture.componentInstance.show.set(false);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('span.kw-badge')).toBeNull();
    expect(fixture.nativeElement.querySelector('span.kw-badge__sr-only')).toBeNull();
  });

  describe('aviso de dev', () => {
    let warn: MockInstance<typeof console.warn>;

    beforeEach(() => {
      warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    });

    afterEach(() => warn.mockRestore());

    it('avisa uma vez com aria-label e kwBadgeLabel, mesmo depois de outra mudança', async () => {
      const fixture = TestBed.createComponent(AriaHost);
      await fixture.whenStable();
      expect(warn).toHaveBeenCalledTimes(1);

      fixture.componentInstance.value.set(5);
      await fixture.whenStable();
      expect(warn).toHaveBeenCalledTimes(1);
    });

    it('não avisa sem aria-label', async () => {
      const fixture = TestBed.createComponent(AriaHost);
      fixture.componentInstance.ariaLabel.set(null);
      await fixture.whenStable();

      expect(warn).not.toHaveBeenCalled();
    });
  });
});
