import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwButton } from './button';
import { KwButtonVariant } from './types/button.types';
import { KwColor } from '../../../core/theme/types/kw-color';

@Component({
  selector: 'kw-test-button-host',
  imports: [KwButton],
  template: `
    <button
      kw-button
      [color]="color()"
      [variant]="variant()"
      [loading]="loading()"
      [loadingText]="loadingText()"
      [disabled]="disabled()"
      [disabledInteractive]="disabledInteractive()"
      (click)="clicks.update((n) => n + 1)"
    >
      Salvar
    </button>
  `,
})
class ButtonHost {
  readonly color = signal<KwColor>('primary');
  readonly variant = signal<KwButtonVariant>('solid');
  readonly loading = signal(false);
  readonly loadingText = signal<string | undefined>(undefined);
  readonly disabled = signal(false);
  readonly disabledInteractive = signal(false);
  readonly clicks = signal(0);
}

@Component({
  selector: 'kw-test-anchor-host',
  imports: [KwButton],
  template: `
    <a kw-button href="#x" [disabled]="disabled()" (click)="clicks.update((n) => n + 1)">Ir</a>
  `,
})
class AnchorHost {
  readonly disabled = signal(false);
  readonly clicks = signal(0);
}

@Component({
  selector: 'kw-test-static-anchor-host',
  imports: [KwButton],
  template: `
    <a kw-button href="#x" aria-disabled="true" (click)="clicks.update((n) => n + 1)">Ir</a>
  `,
})
class StaticAnchorHost {
  readonly clicks = signal(0);
}

describe('KwButton', () => {
  const clickWithEvent = (el: HTMLElement): MouseEvent => {
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    el.dispatchEvent(event);
    return event;
  };

  describe('<button>', () => {
    let fixture: ComponentFixture<ButtonHost>;
    let host: ButtonHost;
    let el: HTMLButtonElement;

    beforeEach(async () => {
      fixture = TestBed.createComponent(ButtonHost);
      host = fixture.componentInstance;
      el = fixture.nativeElement.querySelector('button');
      await fixture.whenStable();
    });

    it('usa primary e solid por padrão e reage a color e variant', async () => {
      expect(el.classList).toContain('kw-button--primary');
      expect(el.classList).toContain('kw-button--solid');

      host.color.set('danger');
      host.variant.set('outline');
      await fixture.whenStable();

      expect(el.classList).toContain('kw-button--danger');
      expect(el.classList).toContain('kw-button--outline');
      expect(el.classList).not.toContain('kw-button--primary');
      expect(el.classList).not.toContain('kw-button--solid');
    });

    it('com disabled usa o atributo nativo, sem aria-disabled, e bloqueia o clique', async () => {
      host.disabled.set(true);
      await fixture.whenStable();

      expect(el.hasAttribute('disabled')).toBe(true);
      expect(el.hasAttribute('aria-disabled')).toBe(false);
      el.click();
      expect(host.clicks()).toBe(0);
    });

    it('com disabled e disabledInteractive usa aria-disabled e bloqueia o clique', async () => {
      host.disabled.set(true);
      host.disabledInteractive.set(true);
      await fixture.whenStable();

      expect(el.hasAttribute('disabled')).toBe(false);
      expect(el.getAttribute('aria-disabled')).toBe('true');
      el.click();
      expect(host.clicks()).toBe(0);
    });

    it('volta a clicar e remove os atributos quando disabled passa de true para false', async () => {
      host.disabled.set(true);
      host.disabledInteractive.set(true);
      await fixture.whenStable();
      el.click();
      expect(host.clicks()).toBe(0);

      host.disabled.set(false);
      await fixture.whenStable();

      expect(el.hasAttribute('disabled')).toBe(false);
      expect(el.hasAttribute('aria-disabled')).toBe(false);
      el.click();
      expect(host.clicks()).toBe(1);
    });

    it('com loading marca aria-busy e aria-disabled e bloqueia o clique', async () => {
      host.loading.set(true);
      await fixture.whenStable();

      expect(el.getAttribute('aria-busy')).toBe('true');
      expect(el.getAttribute('aria-disabled')).toBe('true');
      el.click();
      expect(host.clicks()).toBe(0);
    });

    it('com loading e loadingText esconde o conteúdo e mostra o texto', async () => {
      host.loading.set(true);
      host.loadingText.set('Salvando...');
      await fixture.whenStable();

      const content = el.querySelector('.kw-button__content');
      expect(content?.getAttribute('aria-hidden')).toBe('true');
      expect(el.querySelector('.kw-button__loading-text')?.textContent).toContain('Salvando...');
    });

    it('sem estado nenhum o clique chama o handler', async () => {
      el.click();
      expect(host.clicks()).toBe(1);
    });
  });

  describe('<a href>', () => {
    it('com disabled usa aria-disabled, sem disabled, e cancela o clique', async () => {
      const fixture = TestBed.createComponent(AnchorHost);
      const host = fixture.componentInstance;
      const el: HTMLAnchorElement = fixture.nativeElement.querySelector('a');
      host.disabled.set(true);
      await fixture.whenStable();

      expect(el.getAttribute('aria-disabled')).toBe('true');
      expect(el.hasAttribute('disabled')).toBe(false);

      const event = clickWithEvent(el);

      expect(host.clicks()).toBe(0);
      expect(event.defaultPrevented).toBe(true);
    });

    it('com aria-disabled estático bloqueia o clique', async () => {
      const fixture = TestBed.createComponent(StaticAnchorHost);
      const el: HTMLAnchorElement = fixture.nativeElement.querySelector('a');
      await fixture.whenStable();

      expect(el.getAttribute('aria-disabled')).toBe('true');

      const event = clickWithEvent(el);

      expect(fixture.componentInstance.clicks()).toBe(0);
      expect(event.defaultPrevented).toBe(true);
    });
  });
});
