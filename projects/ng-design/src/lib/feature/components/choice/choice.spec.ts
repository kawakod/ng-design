import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { KwColor } from '../../../core/theme/types/kw-color';
import { KwCheckbox } from '../checkbox/checkbox';
import { KwRadio } from '../radio/radio';
import { KwChoice } from './choice';

@Component({
  selector: 'kw-test-choice-radio-host',
  imports: [KwChoice, KwRadio, ReactiveFormsModule],
  template: `
    <label kw-choice class="extra" [color]="color()" [hideControl]="hideControl()">
      <input kw-radio type="radio" [formControl]="plan" value="free" />
      Free
    </label>
    <label kw-choice>
      <input kw-radio type="radio" [formControl]="plan" value="pro" />
      Pro
    </label>
    <label kw-choice>
      <input kw-radio type="radio" [formControl]="plan" value="team" />
      Team
    </label>
  `,
})
class RadioHost {
  readonly color = signal<KwColor>('primary');
  readonly hideControl = signal(false);
  readonly plan = new FormControl('free', { nonNullable: true });
}

@Component({
  selector: 'kw-test-choice-checkbox-host',
  imports: [KwChoice, KwCheckbox, ReactiveFormsModule],
  template: `
    <label kw-choice>
      <input kw-checkbox type="checkbox" [formControl]="reports" />
      Reports
    </label>
  `,
})
class CheckboxHost {
  readonly reports = new FormControl(false, { nonNullable: true });
}

@Component({
  selector: 'kw-test-choice-name-host',
  imports: [KwChoice, KwRadio],
  template: `
    <label kw-choice hideControl class="empty">
      <input kw-radio type="radio" name="layout" value="grid" />
    </label>
    @if (withText()) {
      <label kw-choice hideControl class="text">
        <input kw-radio type="radio" name="layout" value="list" />
        List
      </label>
    }
  `,
})
class NameHost {
  readonly withText = signal(false);
}

@Component({
  selector: 'kw-test-choice-text-host',
  imports: [KwChoice, KwRadio],
  template: `
    <label kw-choice hideControl>
      <input kw-radio type="radio" name="layout" value="list" />
      List
    </label>
    <label kw-choice hideControl>
      <input kw-radio type="radio" name="layout" value="grid" aria-label="Grid" />
    </label>
  `,
})
class TextHost {}

describe('KwChoice', () => {
  const query = <T extends Element>(root: HTMLElement, selector: string): T => {
    const element = root.querySelector<T>(selector);
    if (!element) throw new Error(`Elemento não encontrado: ${selector}`);
    return element;
  };

  it('aplica as classes; color troca a classe e preserva a estática', async () => {
    const fixture = TestBed.createComponent(RadioHost);
    await fixture.whenStable();
    const card = query<HTMLLabelElement>(fixture.nativeElement, 'label');

    expect(card.classList).toContain('kw-choice');
    expect(card.classList).toContain('kw-choice--primary');
    expect(card.classList).toContain('extra');

    fixture.componentInstance.color.set('warning');
    await fixture.whenStable();

    expect(card.classList).toContain('kw-choice--warning');
    expect(card.classList).not.toContain('kw-choice--primary');
    expect(card.classList).toContain('kw-choice');
    expect(card.classList).toContain('extra');
  });

  it('hideControl aplica kw-choice--hide-control', async () => {
    const fixture = TestBed.createComponent(RadioHost);
    const card = query<HTMLLabelElement>(fixture.nativeElement, 'label');
    await fixture.whenStable();

    expect(card.classList).not.toContain('kw-choice--hide-control');

    fixture.componentInstance.hideControl.set(true);
    await fixture.whenStable();

    expect(card.classList).toContain('kw-choice--hide-control');
  });

  it('clicar no cartão marca o kw-radio interno e muda o valor do FormControl', async () => {
    const fixture = TestBed.createComponent(RadioHost);
    await fixture.whenStable();
    const cards: HTMLLabelElement[] = Array.from(fixture.nativeElement.querySelectorAll('label'));
    const radios: HTMLInputElement[] = Array.from(fixture.nativeElement.querySelectorAll('input'));

    cards[1].click();
    await fixture.whenStable();

    expect(radios[1].checked).toBe(true);
    expect(fixture.componentInstance.plan.value).toBe('pro');

    cards[2].click();
    await fixture.whenStable();

    expect(radios[2].checked).toBe(true);
    expect(radios[1].checked).toBe(false);
    expect(fixture.componentInstance.plan.value).toBe('team');
  });

  it('com kw-checkbox interno, clicar no cartão alterna o valor', async () => {
    const fixture = TestBed.createComponent(CheckboxHost);
    await fixture.whenStable();
    const card = query<HTMLLabelElement>(fixture.nativeElement, 'label');

    card.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.reports.value).toBe(true);

    card.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.reports.value).toBe(false);
  });

  describe('aviso em dev', () => {
    it('hideControl sem texto nem aria-label avisa uma única vez', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const fixture = TestBed.createComponent(NameHost);
      await fixture.whenStable();

      expect(warn).toHaveBeenCalledTimes(1);
      expect(String(warn.mock.calls[0][0])).toContain('[KwChoice] hideControl sem nome acessível');

      // Um novo render não repete o aviso do mesmo cartão, e o cartão com texto não avisa.
      fixture.componentInstance.withText.set(true);
      await fixture.whenStable();

      expect(warn).toHaveBeenCalledTimes(1);
      warn.mockRestore();
    });

    it('não avisa com texto no cartão ou aria-label no input', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const fixture = TestBed.createComponent(TextHost);
      await fixture.whenStable();

      expect(warn).not.toHaveBeenCalled();
      warn.mockRestore();
    });
  });

  it('com hideControl, o input continua no DOM, focável e sem aria-hidden', async () => {
    const fixture = TestBed.createComponent(RadioHost);
    fixture.componentInstance.hideControl.set(true);
    await fixture.whenStable();

    const card = query<HTMLLabelElement>(fixture.nativeElement, 'label');
    const input = query<HTMLInputElement>(card, 'input');

    expect(input.isConnected).toBe(true);
    expect(input.tabIndex).toBe(0);
    expect(input.hasAttribute('aria-hidden')).toBe(false);

    input.focus();
    expect(document.activeElement).toBe(input);
  });
});
