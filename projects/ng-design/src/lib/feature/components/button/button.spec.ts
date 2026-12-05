import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwButton } from './button';
import { KwButtonSize, KwButtonVariant } from './types/button.types';
import { KwColor } from '../../../core/theme/types/kw-color';
import { KwIcon } from '../icon/icon';
import { provideKwIcons } from '../icon/providers/icons.provider';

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

@Component({
  selector: 'kw-test-icon-host',
  imports: [KwButton, KwIcon],
  template: `
    <button kw-button [loading]="loading()" [loadingText]="loadingText()">
      <kw-icon kw-icon-start name="plus" />
      Adicionar
      <kw-icon kw-icon-end name="arrow" />
    </button>
  `,
})
class IconHost {
  readonly loading = signal(false);
  readonly loadingText = signal<string | undefined>(undefined);
}

@Component({
  selector: 'kw-test-icon-only-host',
  imports: [KwButton, KwIcon],
  template: `
    <button kw-button iconOnly [size]="size()" [attr.aria-label]="ariaLabel()">
      <kw-icon name="plus" [label]="iconLabel()" />
    </button>
  `,
})
class IconOnlyHost {
  readonly size = signal<KwButtonSize>('md');
  readonly ariaLabel = signal<string | null>(null);
  readonly iconLabel = signal<string | undefined>(undefined);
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
  describe('com <kw-icon> nos slots', () => {
    let fixture: ComponentFixture<IconHost>;
    let host: IconHost;
    let el: HTMLButtonElement;

    beforeEach(async () => {
      TestBed.configureTestingModule({
        providers: [
          provideKwIcons({
            plus: '<path d="M12 5v14M5 12h14" />',
            arrow: '<path d="M5 12h14M13 6l6 6-6 6" />',
          }),
        ],
      });
      fixture = TestBed.createComponent(IconHost);
      host = fixture.componentInstance;
      el = fixture.nativeElement.querySelector('button');
      await fixture.whenStable();
    });

    it('projeta início, texto e fim nessa ordem dentro de .kw-button__content', () => {
      const content = el.querySelector('.kw-button__content') as HTMLElement;
      const nodes = Array.from(content.childNodes).filter(
        (node) => node.nodeType === Node.ELEMENT_NODE || !!node.textContent?.trim(),
      );

      expect(nodes.length).toBe(3);
      expect((nodes[0] as HTMLElement).tagName).toBe('KW-ICON');
      expect((nodes[0] as HTMLElement).getAttribute('name')).toBe('plus');
      expect(nodes[1].textContent?.trim()).toBe('Adicionar');
      expect((nodes[2] as HTMLElement).tagName).toBe('KW-ICON');
      expect((nodes[2] as HTMLElement).getAttribute('name')).toBe('arrow');
    });

    it('deixa os ícones sem label com aria-hidden="true"', () => {
      const icons = el.querySelectorAll('kw-icon');

      expect(icons.length).toBe(2);
      icons.forEach((icon) => {
        expect(icon.getAttribute('aria-hidden')).toBe('true');
        expect(icon.hasAttribute('aria-label')).toBe(false);
      });
    });

    it('com loading e loadingText esconde o conteúdo, ícones inclusive', async () => {
      host.loading.set(true);
      host.loadingText.set('Salvando...');
      await fixture.whenStable();

      const content = el.querySelector('.kw-button__content') as HTMLElement;
      expect(content.getAttribute('aria-hidden')).toBe('true');
      expect(content.querySelectorAll('kw-icon').length).toBe(2);
      expect(el.querySelector('.kw-button__loading-text')?.textContent).toContain('Salvando...');
    });
  });

  describe('size e iconOnly', () => {
    let fixture: ComponentFixture<IconOnlyHost>;
    let host: IconOnlyHost;
    let el: HTMLButtonElement;
    let warn: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [provideKwIcons({ plus: '<path d="M12 5v14M5 12h14" />' })],
      });
      warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      fixture = TestBed.createComponent(IconOnlyHost);
      host = fixture.componentInstance;
      el = fixture.nativeElement.querySelector('button');
    });

    afterEach(() => warn.mockRestore());

    it('usa md por padrão e troca a classe de tamanho', async () => {
      host.ariaLabel.set('Adicionar');
      await fixture.whenStable();
      expect(el.classList).toContain('kw-button--md');
      expect(el.classList).toContain('kw-button--icon-only');

      host.size.set('lg');
      await fixture.whenStable();
      expect(el.classList).toContain('kw-button--lg');
      expect(el.classList).not.toContain('kw-button--md');
    });

    it('avisa em dev quando não há nome acessível, uma vez só', async () => {
      await fixture.whenStable();
      host.size.set('sm');
      await fixture.whenStable();

      const calls = warn.mock.calls.filter((args: unknown[]) =>
        String(args[0]).includes('[KwButton]'),
      );
      expect(calls.length).toBe(1);
    });

    it('não avisa com aria-label no botão', async () => {
      host.ariaLabel.set('Adicionar');
      await fixture.whenStable();

      expect(warn.mock.calls.some((args: unknown[]) => String(args[0]).includes('[KwButton]'))).toBe(
        false,
      );
    });

    it('não avisa com label no kw-icon', async () => {
      host.iconLabel.set('Adicionar');
      await fixture.whenStable();

      expect(warn.mock.calls.some((args: unknown[]) => String(args[0]).includes('[KwButton]'))).toBe(
        false,
      );
    });
  });
});
