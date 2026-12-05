import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwColor } from '../../../core/theme/types/kw-color';
import { KwButton } from '../button/button';
import { KwIcon } from '../icon/icon';
import { provideKwIcons } from '../icon/providers/icons.provider';
import { KwAlert } from './alert';
import { KwAlertLive } from './types/alert.types';

@Component({
  selector: 'kw-test-alert-host',
  imports: [KwAlert],
  template: `
    <kw-alert id="bare">Sem inputs</kw-alert>
    <kw-alert class="extra" [color]="color()" [live]="live()">Texto</kw-alert>
  `,
})
class AlertHost {
  readonly color = signal<KwColor>('info');
  readonly live = signal<KwAlertLive | undefined>(undefined);
}

@Component({
  selector: 'kw-test-alert-slots-host',
  imports: [KwAlert, KwIcon],
  providers: [provideKwIcons({ info: '<path d="M12 16v-4" />' })],
  template: `
    <kw-alert>
      <kw-icon kw-alert-icon name="info" />
      <span kw-alert-title>Titulo</span>
      Conteudo
    </kw-alert>
  `,
})
class SlotsHost {}

@Component({
  selector: 'kw-test-alert-bare-host',
  imports: [KwAlert],
  template: ` <kw-alert>So conteudo</kw-alert> `,
})
class BareHost {}

@Component({
  selector: 'kw-test-alert-action-host',
  imports: [KwAlert, KwButton],
  template: `
    @if (open()) {
      <kw-alert>
        Conteudo
        <button kw-alert-action kw-button iconOnly aria-label="Fechar" (click)="open.set(false)">
          x
        </button>
      </kw-alert>
    }
  `,
})
class ActionHost {
  readonly open = signal(true);
}

describe('KwAlert', () => {
  describe('classes e role', () => {
    let fixture: ComponentFixture<AlertHost>;
    let host: AlertHost;
    let el: HTMLElement;

    beforeEach(async () => {
      fixture = TestBed.createComponent(AlertHost);
      host = fixture.componentInstance;
      el = fixture.nativeElement.querySelector('kw-alert.extra');
      await fixture.whenStable();
    });

    it('sem inputs usa kw-alert, kw-alert--info e role status', () => {
      const bare = fixture.nativeElement.querySelector('#bare') as HTMLElement;
      expect(bare.classList).toContain('kw-alert--info');
      expect(bare.getAttribute('role')).toBe('status');
      expect(el.classList).toContain('kw-alert');
      expect(el.classList).toContain('kw-alert--info');
      expect(el.getAttribute('role')).toBe('status');
    });

    it('danger e warning viram role alert e a classe de cor troca', async () => {
      host.color.set('danger');
      await fixture.whenStable();
      expect(el.classList).toContain('kw-alert--danger');
      expect(el.classList).not.toContain('kw-alert--info');
      expect(el.getAttribute('role')).toBe('alert');

      host.color.set('warning');
      await fixture.whenStable();
      expect(el.getAttribute('role')).toBe('alert');
    });

    it('live polite em danger dá status e assertive em info dá alert', async () => {
      host.color.set('danger');
      host.live.set('polite');
      await fixture.whenStable();
      expect(el.getAttribute('role')).toBe('status');

      host.color.set('info');
      host.live.set('assertive');
      await fixture.whenStable();
      expect(el.getAttribute('role')).toBe('alert');
    });

    it('live off remove o role em qualquer cor', async () => {
      host.live.set('off');
      for (const color of ['info', 'danger', 'warning'] as const) {
        host.color.set(color);
        await fixture.whenStable();
        expect(el.hasAttribute('role')).toBe(false);
      }
    });

    it('mantém a classe do consumidor', () => {
      expect(el.classList).toContain('extra');
      expect(el.classList).toContain('kw-alert');
    });
  });

  it('projeta ícone, título e conteúdo e deixa o kw-icon decorativo', async () => {
    const fixture = TestBed.createComponent(SlotsHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    const icon = el.querySelector('.kw-alert__icon kw-icon');
    expect(icon).not.toBeNull();
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('.kw-alert__body [kw-alert-title]')?.textContent).toContain('Titulo');
    expect(el.querySelector('.kw-alert__content')?.textContent).toContain('Conteudo');
  });

  it('sem ícone e sem ação, os slots ficam vazios', async () => {
    const fixture = TestBed.createComponent(BareHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('.kw-alert__icon')?.childNodes.length).toBe(0);
    expect(el.querySelector('.kw-alert__action')?.childNodes.length).toBe(0);
  });

  it('projeta a ação em kw-alert__action e o clique chega ao consumidor', async () => {
    const fixture = TestBed.createComponent(ActionHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    const action = el.querySelector('button[kw-alert-action]') as HTMLButtonElement;
    expect(action.parentElement?.classList).toContain('kw-alert__action');
    expect(action.closest('.kw-alert__content')).toBeNull();
    expect(action.closest('.kw-alert__body')).toBeNull();

    action.click();
    await fixture.whenStable();
    expect(el.querySelector('kw-alert')).toBeNull();
  });
});
