import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';

import { KwHint } from '../form-field/directives/hint';
import { KwLabel } from '../form-field/directives/label';
import { KwFormField } from '../form-field/form-field';
import { KwTextarea } from './textarea';

@Component({
  selector: 'kw-test-textarea-attributes-host',
  imports: [KwTextarea],
  template: `
    <textarea kw-textarea id="bio" aria-describedby="extra" required></textarea>
    <textarea kw-textarea class="optional"></textarea>
    <textarea kw-textarea class="initial">Olá</textarea>
  `,
})
class AttributesHost {}

@Component({
  selector: 'kw-test-textarea-reactive-host',
  imports: [KwTextarea, ReactiveFormsModule],
  template: `
    <form [formGroup]="group">
      <textarea kw-textarea formControlName="bio" [valid]="valid()"></textarea>
    </form>
  `,
})
class ReactiveHost {
  readonly group = new FormGroup({ bio: new FormControl('', [Validators.required]) });
  readonly valid = signal<boolean | undefined>(undefined);
}

@Component({
  selector: 'kw-test-textarea-signal-host',
  imports: [KwTextarea, FormField],
  template: `<textarea kw-textarea [formField]="userForm.bio"></textarea>`,
})
class SignalHost {
  readonly model = signal({ bio: '' });
  readonly userForm = form(this.model, (p) => {
    required(p.bio);
  });
}

@Component({
  selector: 'kw-test-textarea-field-host',
  imports: [KwFormField, KwLabel, KwHint, KwTextarea],
  template: `
    <kw-form-field>
      <label kw-label>Bio</label>
      <textarea kw-textarea></textarea>
      <span kw-hint>Fale de você.</span>
    </kw-form-field>
  `,
})
class FieldHost {}

describe('KwTextarea', () => {
  it('aplica a classe e o KwFieldControl por hostDirectives', async () => {
    const fixture = TestBed.createComponent(AttributesHost);
    await fixture.whenStable();

    const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('#bio');
    expect(textarea.classList).toContain('kw-textarea');
    expect(textarea.hasAttribute('kwfieldcontrol')).toBe(true);
  });

  it('o id do consumidor prevalece e o aria-describedby estático é mantido', async () => {
    const fixture = TestBed.createComponent(AttributesHost);
    await fixture.whenStable();

    const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('textarea');
    expect(textarea.id).toBe('bio');
    expect(textarea.getAttribute('aria-describedby')).toBe('extra');
  });

  it('marca aria-required com o atributo required e não marca o campo opcional', async () => {
    const fixture = TestBed.createComponent(AttributesHost);
    await fixture.whenStable();

    const requiredEl: HTMLTextAreaElement = fixture.nativeElement.querySelector('#bio');
    const optionalEl: HTMLTextAreaElement = fixture.nativeElement.querySelector('.optional');
    expect(requiredEl.getAttribute('aria-required')).toBe('true');
    expect(optionalEl.hasAttribute('aria-required')).toBe(false);
  });

  it('o texto projetado vira o valor inicial', async () => {
    const fixture = TestBed.createComponent(AttributesHost);
    await fixture.whenStable();

    const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('.initial');
    expect(textarea.value).toBe('Olá');
  });

  describe('reactive forms', () => {
    it('marca aria-required com Validators.required', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      await fixture.whenStable();

      const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('textarea');
      expect(textarea.getAttribute('aria-required')).toBe('true');
      expect(textarea.hasAttribute('required')).toBe(false);
    });

    it('só marca aria-invalid depois de touched', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('textarea');
      await fixture.whenStable();

      expect(textarea.hasAttribute('aria-invalid')).toBe(false);
      expect(textarea.classList).not.toContain('kw-textarea--invalid');

      fixture.componentInstance.group.controls.bio.markAsTouched();
      await fixture.whenStable();

      expect(textarea.getAttribute('aria-invalid')).toBe('true');
      expect(textarea.classList).toContain('kw-textarea--invalid');
    });

    it('só marca aria-invalid depois de dirty', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('textarea');
      await fixture.whenStable();

      fixture.componentInstance.group.controls.bio.markAsDirty();
      await fixture.whenStable();

      expect(textarea.getAttribute('aria-invalid')).toBe('true');
    });

    it('marca aria-invalid depois do submit e limpa no reset', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const formEl: HTMLFormElement = fixture.nativeElement.querySelector('form');
      const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('textarea');
      await fixture.whenStable();

      formEl.dispatchEvent(new Event('submit', { cancelable: true }));
      await fixture.whenStable();
      expect(textarea.getAttribute('aria-invalid')).toBe('true');
      expect(textarea.classList).toContain('kw-textarea--invalid');

      formEl.dispatchEvent(new Event('reset', { cancelable: true }));
      await fixture.whenStable();
      expect(textarea.hasAttribute('aria-invalid')).toBe(false);
    });

    it('valid forçado vence o estado do controle', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const host = fixture.componentInstance;
      const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('textarea');

      host.valid.set(false);
      await fixture.whenStable();
      expect(textarea.getAttribute('aria-invalid')).toBe('true');

      host.group.controls.bio.markAsTouched();
      host.valid.set(true);
      await fixture.whenStable();
      expect(textarea.hasAttribute('aria-invalid')).toBe(false);
      expect(textarea.classList).not.toContain('kw-textarea--invalid');
    });
  });

  describe('Signal Forms', () => {
    it('marca aria-required com required() e só fica inválido depois de touched', async () => {
      const fixture = TestBed.createComponent(SignalHost);
      const textarea: HTMLTextAreaElement = fixture.nativeElement.querySelector('textarea');
      await fixture.whenStable();

      expect(textarea.getAttribute('aria-required')).toBe('true');
      expect(textarea.hasAttribute('aria-invalid')).toBe(false);

      fixture.componentInstance.userForm.bio().markAsTouched();
      await fixture.whenStable();

      expect(textarea.getAttribute('aria-invalid')).toBe('true');
      expect(textarea.classList).toContain('kw-textarea--invalid');
    });
  });

  describe('dentro do kw-form-field', () => {
    it('liga o label ao textarea e o hint ao aria-describedby', async () => {
      const fixture = TestBed.createComponent(FieldHost);
      await fixture.whenStable();

      const el: HTMLElement = fixture.nativeElement;
      const textarea = el.querySelector('textarea') as HTMLTextAreaElement;
      const label = el.querySelector('label[kw-label]') as HTMLLabelElement;
      const hint = el.querySelector('[kw-hint]') as HTMLElement;

      expect(textarea.id).not.toBe('');
      expect(label.htmlFor).toBe(textarea.id);
      expect(textarea.getAttribute('aria-describedby')).toContain(hint.id);
    });
  });
});
