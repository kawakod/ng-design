import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  FormControl,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';
import { Subject } from 'rxjs';

import { KwInput } from './input';

@Component({
  selector: 'kw-test-input-reactive-host',
  imports: [KwInput, ReactiveFormsModule],
  template: `
    <form [formGroup]="group">
      <input kw-input formControlName="email" [valid]="valid()" />
    </form>
  `,
})
class ReactiveHost {
  readonly group = new FormGroup({ email: new FormControl('', [Validators.required]) });
  readonly valid = signal<boolean | undefined>(undefined);
}

@Component({
  selector: 'kw-test-input-attributes-host',
  imports: [KwInput],
  template: `
    <input kw-input id="email" aria-describedby="extra" required />
    <input kw-input class="optional" />
  `,
})
class AttributesHost {}

@Component({
  selector: 'kw-test-input-signal-host',
  imports: [KwInput, FormField],
  template: `<input kw-input [formField]="userForm.name" />`,
})
class SignalHost {
  readonly model = signal({ name: '' });
  readonly userForm = form(this.model, (p) => {
    required(p.name);
  });
}

describe('KwInput', () => {
  it('aplica a classe e o KwFieldControl por hostDirectives', async () => {
    const fixture = TestBed.createComponent(AttributesHost);
    await fixture.whenStable();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('#email');
    expect(input.classList).toContain('kw-input');
    expect(input.hasAttribute('kwfieldcontrol')).toBe(true);
  });

  it('o id do consumidor prevalece e o aria-describedby estático é mantido', async () => {
    const fixture = TestBed.createComponent(AttributesHost);
    await fixture.whenStable();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    expect(input.id).toBe('email');
    expect(input.getAttribute('aria-describedby')).toBe('extra');
  });

  it('marca aria-required com o atributo required e não marca o campo opcional', async () => {
    const fixture = TestBed.createComponent(AttributesHost);
    await fixture.whenStable();

    const [requiredInput, optionalInput]: HTMLInputElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('input'),
    );
    expect(requiredInput.getAttribute('aria-required')).toBe('true');
    expect(optionalInput.hasAttribute('aria-required')).toBe(false);
  });

  describe('reactive forms', () => {
    it('marca aria-required com Validators.required, sem atributo required nativo', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      await fixture.whenStable();

      const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
      expect(input.getAttribute('aria-required')).toBe('true');
      expect(input.hasAttribute('required')).toBe(false);
    });

    it('só marca aria-invalid depois de touched', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const control = fixture.componentInstance.group.controls.email;
      const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
      await fixture.whenStable();

      expect(input.hasAttribute('aria-invalid')).toBe(false);
      expect(input.classList).not.toContain('kw-input--invalid');

      control.markAsTouched();
      await fixture.whenStable();

      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(input.classList).toContain('kw-input--invalid');
    });

    it('só marca aria-invalid depois de dirty', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const control = fixture.componentInstance.group.controls.email;
      const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
      await fixture.whenStable();

      control.markAsDirty();
      await fixture.whenStable();

      expect(input.getAttribute('aria-invalid')).toBe('true');
    });

    it('marca aria-invalid depois do submit do FormGroupDirective e limpa no reset', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const formEl: HTMLFormElement = fixture.nativeElement.querySelector('form');
      const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
      await fixture.whenStable();

      formEl.dispatchEvent(new Event('submit', { cancelable: true }));
      await fixture.whenStable();

      expect(input.getAttribute('aria-invalid')).toBe('true');

      formEl.dispatchEvent(new Event('reset', { cancelable: true }));
      await fixture.whenStable();

      expect(input.hasAttribute('aria-invalid')).toBe(false);
    });

    it('valid forçado vence o estado do controle', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const host = fixture.componentInstance;
      const input: HTMLInputElement = fixture.nativeElement.querySelector('input');

      host.valid.set(false);
      await fixture.whenStable();

      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(input.classList).toContain('kw-input--invalid');

      host.group.controls.email.markAsTouched();
      host.valid.set(true);
      await fixture.whenStable();

      expect(input.hasAttribute('aria-invalid')).toBe(false);
      expect(input.classList).not.toContain('kw-input--invalid');
    });

    it('ao destruir, não deixa assinatura pendente no controle nem no form', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      await fixture.whenStable();

      const control = fixture.componentInstance.group.controls.email;
      // `events` é `_events.asObservable()`; o Subject diz se ainda há assinantes.
      const events = (control as unknown as { _events: Subject<unknown> })._events;
      const ngSubmit = fixture.debugElement
        .query(By.directive(FormGroupDirective))
        .injector.get(FormGroupDirective).ngSubmit;
      expect(events.observed).toBe(true);
      expect(ngSubmit.observed).toBe(true);

      fixture.destroy();

      expect(events.observed).toBe(false);
      expect(ngSubmit.observed).toBe(false);
    });
  });

  describe('Signal Forms', () => {
    it('marca aria-required com required() e só fica inválido depois de touched', async () => {
      const fixture = TestBed.createComponent(SignalHost);
      const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
      await fixture.whenStable();

      expect(input.getAttribute('aria-required')).toBe('true');
      expect(input.hasAttribute('aria-invalid')).toBe(false);

      fixture.componentInstance.userForm.name().markAsTouched();
      await fixture.whenStable();

      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(input.classList).toContain('kw-input--invalid');
    });
  });
});
