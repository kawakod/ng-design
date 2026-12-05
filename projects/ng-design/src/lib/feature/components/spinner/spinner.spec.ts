import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwSpinner } from './spinner';
import { KwColor } from '../../../core/theme/types/kw-color';

@Component({
  selector: 'kw-test-spinner-host',
  imports: [KwSpinner],
  template: `
    <kw-spinner
      class="meu-spinner"
      [color]="color()"
      [label]="label()"
      [decorative]="decorative()"
    />
  `,
})
class SpinnerHost {
  readonly color = signal<KwColor | undefined>(undefined);
  readonly label = signal('Carregando…');
  readonly decorative = signal(false);
}

@Component({
  selector: 'kw-test-spinner-default-host',
  imports: [KwSpinner],
  template: `<kw-spinner />`,
})
class DefaultSpinnerHost {}

describe('KwSpinner', () => {
  const colors: KwColor[] = ['primary', 'secondary', 'success', 'warning', 'danger', 'info'];

  let fixture: ComponentFixture<SpinnerHost>;
  let host: SpinnerHost;
  let el: HTMLElement;

  const colorClasses = (): string[] =>
    Array.from(el.classList).filter((cls) => cls.startsWith('kw-spinner--'));

  beforeEach(async () => {
    fixture = TestBed.createComponent(SpinnerHost);
    host = fixture.componentInstance;
    el = fixture.nativeElement.querySelector('kw-spinner');
    await fixture.whenStable();
  });

  it('sem decorative tem role="status" e o texto do label para leitores de tela', async () => {
    expect(el.getAttribute('role')).toBe('status');
    expect(el.hasAttribute('aria-hidden')).toBe(false);
    expect(el.querySelector('.kw-spinner__label')?.textContent).toBe('Carregando…');

    host.label.set('Enviando arquivo');
    await fixture.whenStable();

    expect(el.querySelector('.kw-spinner__label')?.textContent).toBe('Enviando arquivo');
  });

  it('sem label usa o texto padrão "Carregando…"', async () => {
    const defaultFixture = TestBed.createComponent(DefaultSpinnerHost);
    await defaultFixture.whenStable();

    const label = defaultFixture.nativeElement.querySelector('.kw-spinner__label');
    expect(label?.textContent).toBe('Carregando…');
  });

  it('com decorative tem aria-hidden="true", sem role e sem texto', async () => {
    host.decorative.set(true);
    await fixture.whenStable();

    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.hasAttribute('role')).toBe(false);
    expect(el.querySelector('.kw-spinner__label')).toBeNull();
  });

  it.each(colors)('com color=%s aplica somente a classe kw-spinner--<cor>', async (color) => {
    host.color.set(color);
    await fixture.whenStable();

    expect(colorClasses()).toEqual([`kw-spinner--${color}`]);
  });

  it('sem color não aplica nenhuma classe de cor', () => {
    expect(colorClasses()).toEqual([]);
  });

  it('preserva a classe estática do consumidor e troca só a classe de cor', async () => {
    host.color.set('danger');
    await fixture.whenStable();

    expect(el.classList).toContain('meu-spinner');
    expect(el.classList).toContain('kw-spinner');
    expect(el.classList).toContain('kw-spinner--danger');

    host.color.set('info');
    await fixture.whenStable();

    expect(el.classList).toContain('meu-spinner');
    expect(el.classList).toContain('kw-spinner');
    expect(el.classList).not.toContain('kw-spinner--danger');
    expect(el.classList).toContain('kw-spinner--info');
  });
});
