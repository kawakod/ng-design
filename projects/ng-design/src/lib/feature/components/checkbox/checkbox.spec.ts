import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';

import { KwColor } from '../../../core/theme/types/kw-color';
import { KwHint } from '../form-field/directives/hint';
import { KwLabel } from '../form-field/directives/label';
import { KwFormField } from '../form-field/form-field';
import { KwCheckbox } from './checkbox';

@Component({
  selector: 'kw-test-checkbox-basic-host',
  imports: [KwCheckbox],
  template: `
    <input
      kw-checkbox
      type="checkbox"
      class="extra"
      [color]="color()"
      [indeterminate]="indeterminate()"
      [valid]="valid()"
    />
  `,
})
class BasicHost {
  readonly color = signal<KwColor>('primary');
  readonly indeterminate = signal(false);
  readonly valid = signal<boolean | undefined>(undefined);
}

@Component({
  selector: 'kw-test-checkbox-reactive-host',
  imports: [KwCheckbox, ReactiveFormsModule],
  template: `
    <form [formGroup]="group">
      <input kw-checkbox type="checkbox" class="terms" formControlName="terms" />
      <input kw-checkbox type="checkbox" class="news" formControlName="news" [required]="true" />
    </form>
  `,
})
class ReactiveHost {
  readonly group = new FormGroup({
    terms: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] }),
    news: new FormControl(false, { nonNullable: true }),
  });
}

@Component({
  selector: 'kw-test-checkbox-signal-host',
  imports: [KwCheckbox, FormField],
  template: `<input kw-checkbox type="checkbox" [formField]="termsForm.terms" />`,
})
class SignalHost {
  readonly model = signal({ terms: false });
  readonly termsForm = form(this.model, (p) => {
    required(p.terms);
  });
}

@Component({
  selector: 'kw-test-checkbox-field-host',
  imports: [KwCheckbox, KwFormField, KwLabel, KwHint, ReactiveFormsModule],
  template: `
    <kw-form-field>
      <label kw-label>
        <input kw-checkbox type="checkbox" [formControl]="terms" />
        I accept the terms
      </label>
      <span kw-hint>Required to create the account.</span>
    </kw-form-field>
  `,
})
class FieldHost {
  readonly terms = new FormControl(false, {
    nonNullable: true,
    validators: [Validators.requiredTrue],
  });
}

describe('KwCheckbox', () => {
  const query = <T extends Element>(root: HTMLElement, selector: string): T => {
    const element = root.querySelector<T>(selector);
    if (!element) throw new Error(`Elemento não encontrado: ${selector}`);
    return element;
  };

  it('aplica as classes e o KwFieldControl; color troca a classe e preserva a estática', async () => {
    const fixture = TestBed.createComponent(BasicHost);
    await fixture.whenStable();
    const input = query<HTMLInputElement>(fixture.nativeElement, 'input');

    expect(input.classList).toContain('kw-checkbox');
    expect(input.classList).toContain('kw-checkbox--primary');
    expect(input.classList).toContain('extra');
    expect(input.hasAttribute('kwfieldcontrol')).toBe(true);

    fixture.componentInstance.color.set('success');
    await fixture.whenStable();

    expect(input.classList).toContain('kw-checkbox--success');
    expect(input.classList).not.toContain('kw-checkbox--primary');
    expect(input.classList).toContain('kw-checkbox');
    expect(input.classList).toContain('extra');
  });

  describe('indeterminate', () => {
    it('aplica o estado misto, o clique o limpa e o app consegue reaplicá-lo', async () => {
      const fixture = TestBed.createComponent(BasicHost);
      const host = fixture.componentInstance;
      const input = query<HTMLInputElement>(fixture.nativeElement, 'input');

      host.indeterminate.set(true);
      await fixture.whenStable();

      expect(input.indeterminate).toBe(true);

      input.click();
      await fixture.whenStable();

      expect(input.indeterminate).toBe(false);
      expect(input.checked).toBe(true);

      host.indeterminate.set(false);
      await fixture.whenStable();
      host.indeterminate.set(true);
      await fixture.whenStable();

      expect(input.indeterminate).toBe(true);
    });
  });

  describe('reactive forms', () => {
    it('Validators.requiredTrue marca aria-required', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      await fixture.whenStable();

      const terms = query<HTMLInputElement>(fixture.nativeElement, '.terms');
      expect(terms.getAttribute('aria-required')).toBe('true');
    });

    it('[required] (CheckboxRequiredValidator) marca aria-required', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      await fixture.whenStable();

      const news = query<HTMLInputElement>(fixture.nativeElement, '.news');
      expect(news.getAttribute('aria-required')).toBe('true');
    });

    it('só fica inválido depois de touched, e marcar limpa o inválido', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const terms = query<HTMLInputElement>(fixture.nativeElement, '.terms');
      await fixture.whenStable();

      expect(terms.hasAttribute('aria-invalid')).toBe(false);
      expect(terms.classList).not.toContain('kw-checkbox--invalid');

      fixture.componentInstance.group.controls.terms.markAsTouched();
      await fixture.whenStable();

      expect(terms.getAttribute('aria-invalid')).toBe('true');
      expect(terms.classList).toContain('kw-checkbox--invalid');

      terms.click();
      await fixture.whenStable();

      expect(fixture.componentInstance.group.controls.terms.value).toBe(true);
      expect(terms.hasAttribute('aria-invalid')).toBe(false);
      expect(terms.classList).not.toContain('kw-checkbox--invalid');
    });

    it('fica inválido depois do submit', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const root: HTMLElement = fixture.nativeElement;
      const terms = query<HTMLInputElement>(root, '.terms');
      await fixture.whenStable();

      query<HTMLFormElement>(root, 'form').dispatchEvent(new Event('submit', { cancelable: true }));
      await fixture.whenStable();

      expect(terms.getAttribute('aria-invalid')).toBe('true');
    });
  });

  describe('Signal Forms', () => {
    it('required() marca aria-required, fica inválido depois de touched e o clique atualiza o model', async () => {
      const fixture = TestBed.createComponent(SignalHost);
      const host = fixture.componentInstance;
      const input = query<HTMLInputElement>(fixture.nativeElement, 'input');
      await fixture.whenStable();

      expect(input.getAttribute('aria-required')).toBe('true');
      expect(input.hasAttribute('aria-invalid')).toBe(false);

      host.termsForm.terms().markAsTouched();
      await fixture.whenStable();

      expect(input.getAttribute('aria-invalid')).toBe('true');

      input.click();
      await fixture.whenStable();

      expect(host.model().terms).toBe(true);
      expect(input.hasAttribute('aria-invalid')).toBe(false);
    });
  });

  describe('dentro de <kw-form-field>', () => {
    it('liga for/id, o asterisco e o aria-describedby do hint', async () => {
      const fixture = TestBed.createComponent(FieldHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      const input = query<HTMLInputElement>(root, 'input');
      const label = query<HTMLLabelElement>(root, 'label');
      const hint = query<HTMLElement>(root, '[kw-hint]');

      expect(input.id).toBeTruthy();
      expect(label.htmlFor).toBe(input.id);
      expect(label.classList).toContain('kw-label--required');
      expect(input.getAttribute('aria-required')).toBe('true');
      expect(input.getAttribute('aria-describedby')).toBe(hint.id);
    });
  });

  it('valid forçado vence o estado do controle', async () => {
    const fixture = TestBed.createComponent(BasicHost);
    const host = fixture.componentInstance;
    const input = query<HTMLInputElement>(fixture.nativeElement, 'input');

    host.valid.set(false);
    await fixture.whenStable();

    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.classList).toContain('kw-checkbox--invalid');

    host.valid.set(true);
    await fixture.whenStable();

    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(input.classList).not.toContain('kw-checkbox--invalid');
  });
});
