import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';

import { KwLabel } from '../form-field/directives/label';
import { KwFormField } from '../form-field/form-field';
import { KwSelect } from './select';

@Component({
  selector: 'kw-test-select-attributes-host',
  imports: [KwSelect],
  template: `
    <select kw-select id="role" aria-describedby="extra" required>
      <option value="">Escolha</option>
      @for (role of roles; track role) {
        <option [value]="role">{{ role }}</option>
      }
    </select>
    <select kw-select class="optional">
      <option>A</option>
    </select>
  `,
})
class AttributesHost {
  readonly roles = ['viewer', 'editor'];
}

@Component({
  selector: 'kw-test-select-reactive-host',
  imports: [KwSelect, ReactiveFormsModule],
  template: `
    <form [formGroup]="group">
      <select kw-select formControlName="role" [valid]="valid()">
        <option value="">Escolha</option>
        <option value="editor">Editor</option>
      </select>
    </form>
  `,
})
class ReactiveHost {
  readonly group = new FormGroup({ role: new FormControl('', [Validators.required]) });
  readonly valid = signal<boolean | undefined>(undefined);
}

@Component({
  selector: 'kw-test-select-signal-host',
  imports: [KwSelect, FormField],
  template: `
    <select kw-select [formField]="userForm.role">
      <option value="">Escolha</option>
      <option value="editor">Editor</option>
    </select>
  `,
})
class SignalHost {
  readonly model = signal({ role: '' });
  readonly userForm = form(this.model, (p) => {
    required(p.role);
  });
}

@Component({
  selector: 'kw-test-select-field-host',
  imports: [KwFormField, KwLabel, KwSelect],
  template: `
    <kw-form-field>
      <label kw-label>Perfil</label>
      <select kw-select>
        <option>A</option>
      </select>
    </kw-form-field>
  `,
})
class FieldHost {}

describe('KwSelect', () => {
  it('aplica a classe, o KwFieldControl e projeta as options', async () => {
    const fixture = TestBed.createComponent(AttributesHost);
    await fixture.whenStable();

    const select: HTMLSelectElement = fixture.nativeElement.querySelector('#role');
    expect(select.classList).toContain('kw-select');
    expect(select.hasAttribute('kwfieldcontrol')).toBe(true);
    expect(select.querySelectorAll('option').length).toBe(3);
    expect(select.options[2].value).toBe('editor');
  });

  it('o id do consumidor prevalece e o aria-describedby estático é mantido', async () => {
    const fixture = TestBed.createComponent(AttributesHost);
    await fixture.whenStable();

    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    expect(select.id).toBe('role');
    expect(select.getAttribute('aria-describedby')).toBe('extra');
  });

  it('marca aria-required com o atributo required e não marca o campo opcional', async () => {
    const fixture = TestBed.createComponent(AttributesHost);
    await fixture.whenStable();

    const requiredEl: HTMLSelectElement = fixture.nativeElement.querySelector('#role');
    const optionalEl: HTMLSelectElement = fixture.nativeElement.querySelector('.optional');
    expect(requiredEl.getAttribute('aria-required')).toBe('true');
    expect(optionalEl.hasAttribute('aria-required')).toBe(false);
  });

  describe('reactive forms', () => {
    it('marca aria-required com Validators.required', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      await fixture.whenStable();

      const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
      expect(select.getAttribute('aria-required')).toBe('true');
    });

    it('só marca aria-invalid depois de touched', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
      await fixture.whenStable();

      expect(select.hasAttribute('aria-invalid')).toBe(false);
      expect(select.classList).not.toContain('kw-select--invalid');

      fixture.componentInstance.group.controls.role.markAsTouched();
      await fixture.whenStable();

      expect(select.getAttribute('aria-invalid')).toBe('true');
      expect(select.classList).toContain('kw-select--invalid');
    });

    it('só marca aria-invalid depois de dirty', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
      await fixture.whenStable();

      fixture.componentInstance.group.controls.role.markAsDirty();
      await fixture.whenStable();

      expect(select.getAttribute('aria-invalid')).toBe('true');
    });

    it('marca aria-invalid depois do submit e limpa no reset', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const formEl: HTMLFormElement = fixture.nativeElement.querySelector('form');
      const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
      await fixture.whenStable();

      formEl.dispatchEvent(new Event('submit', { cancelable: true }));
      await fixture.whenStable();
      expect(select.getAttribute('aria-invalid')).toBe('true');

      formEl.dispatchEvent(new Event('reset', { cancelable: true }));
      await fixture.whenStable();
      expect(select.hasAttribute('aria-invalid')).toBe(false);
    });

    it('valid forçado vence o estado do controle', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const host = fixture.componentInstance;
      const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');

      host.valid.set(false);
      await fixture.whenStable();
      expect(select.getAttribute('aria-invalid')).toBe('true');

      host.group.controls.role.markAsTouched();
      host.valid.set(true);
      await fixture.whenStable();
      expect(select.hasAttribute('aria-invalid')).toBe(false);
      expect(select.classList).not.toContain('kw-select--invalid');
    });
  });

  describe('Signal Forms', () => {
    it('escolher uma opção atualiza o model', async () => {
      const fixture = TestBed.createComponent(SignalHost);
      const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
      await fixture.whenStable();

      expect(select.getAttribute('aria-required')).toBe('true');

      select.value = 'editor';
      // O navegador dispara `input` e depois `change`; o Signal Forms escuta só o `input`.
      select.dispatchEvent(new Event('input'));
      select.dispatchEvent(new Event('change'));
      await fixture.whenStable();

      expect(fixture.componentInstance.model().role).toBe('editor');
    });
  });

  describe('dentro do kw-form-field', () => {
    it('liga o label ao select', async () => {
      const fixture = TestBed.createComponent(FieldHost);
      await fixture.whenStable();

      const el: HTMLElement = fixture.nativeElement;
      const select = el.querySelector('select') as HTMLSelectElement;
      const label = el.querySelector('label[kw-label]') as HTMLLabelElement;

      expect(select.id).not.toBe('');
      expect(label.htmlFor).toBe(select.id);
    });
  });
});
