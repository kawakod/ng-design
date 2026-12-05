import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  FormControl,
  FormGroup,
  FormGroupDirective,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';
import { Subject } from 'rxjs';

import { KwColor } from '../../../core/theme/types/kw-color';
import { KwRadio } from './radio';

@Component({
  selector: 'kw-test-radio-basic-host',
  imports: [KwRadio],
  template: `
    <input
      kw-radio
      type="radio"
      class="extra"
      name="basic"
      [color]="color()"
      [valid]="valid()"
      [attr.aria-describedby]="describedBy()"
    />
    <input kw-radio type="radio" name="basic" id="static-id" />
  `,
})
class BasicHost {
  readonly color = signal<KwColor>('primary');
  readonly valid = signal<boolean | undefined>(undefined);
  readonly describedBy = signal<string | null>(null);
}

@Component({
  selector: 'kw-test-radio-reactive-host',
  imports: [KwRadio, ReactiveFormsModule],
  template: `
    <form [formGroup]="group">
      <input kw-radio type="radio" formControlName="plan" value="free" />
      <input kw-radio type="radio" formControlName="plan" value="pro" />
      <input kw-radio type="radio" formControlName="plan" value="team" />
    </form>
  `,
})
class ReactiveHost {
  readonly group = new FormGroup({ plan: new FormControl('', [Validators.required]) });
}

@Component({
  selector: 'kw-test-radio-template-host',
  imports: [KwRadio, FormsModule],
  template: `
    <form>
      <input kw-radio type="radio" name="plan" value="free" [(ngModel)]="plan" required />
      <input kw-radio type="radio" name="plan" value="pro" [(ngModel)]="plan" required />
    </form>
  `,
})
class TemplateHost {
  plan = '';
}

@Component({
  selector: 'kw-test-radio-signal-host',
  imports: [KwRadio, FormField],
  template: `
    <input kw-radio type="radio" value="free" [formField]="planForm.plan" />
    <input kw-radio type="radio" value="pro" [formField]="planForm.plan" />
    <input kw-radio type="radio" value="team" [formField]="planForm.plan" />
  `,
})
class SignalHost {
  readonly model = signal({ plan: '' });
  readonly planForm = form(this.model, (p) => {
    required(p.plan);
  });
}

describe('KwRadio', () => {
  const radios = (fixture: ComponentFixture<unknown>): KwRadio[] =>
    fixture.debugElement.queryAll(By.directive(KwRadio)).map((el) => el.injector.get(KwRadio));

  const inputs = (fixture: ComponentFixture<unknown>): HTMLInputElement[] =>
    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('input'));

  it('aplica as classes; color troca a classe e preserva a estática', async () => {
    const fixture = TestBed.createComponent(BasicHost);
    await fixture.whenStable();
    const [input] = inputs(fixture);

    expect(input.classList).toContain('kw-radio');
    expect(input.classList).toContain('kw-radio--primary');
    expect(input.classList).toContain('extra');

    fixture.componentInstance.color.set('danger');
    await fixture.whenStable();

    expect(input.classList).toContain('kw-radio--danger');
    expect(input.classList).not.toContain('kw-radio--primary');
    expect(input.classList).toContain('kw-radio');
    expect(input.classList).toContain('extra');
  });

  it('não tem aria-required, kwFieldControl nem id gerado; mantém o id estático', async () => {
    const fixture = TestBed.createComponent(BasicHost);
    await fixture.whenStable();
    const [first, second] = inputs(fixture);

    expect(first.hasAttribute('aria-required')).toBe(false);
    expect(first.hasAttribute('kwfieldcontrol')).toBe(false);
    expect(first.hasAttribute('id')).toBe(false);
    expect(second.id).toBe('static-id');
  });

  it('o aria-describedby dinâmico do consumidor chega ao elemento', async () => {
    const fixture = TestBed.createComponent(BasicHost);
    const [input] = inputs(fixture);

    fixture.componentInstance.describedBy.set('help');
    await fixture.whenStable();

    expect(input.getAttribute('aria-describedby')).toBe('help');
  });

  it('valid forçado vence o estado do controle', async () => {
    const fixture = TestBed.createComponent(BasicHost);
    const host = fixture.componentInstance;
    const [input] = inputs(fixture);

    host.valid.set(false);
    await fixture.whenStable();

    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.classList).toContain('kw-radio--invalid');

    host.valid.set(true);
    await fixture.whenStable();

    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(input.classList).not.toContain('kw-radio--invalid');
  });

  describe('reactive forms', () => {
    it('clicar no segundo radio atualiza o valor', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      await fixture.whenStable();

      inputs(fixture)[1].click();
      await fixture.whenStable();

      expect(fixture.componentInstance.group.controls.plan.value).toBe('pro');
    });

    it('Validators.required: required() e errors() no radio', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      await fixture.whenStable();

      for (const radio of radios(fixture)) {
        expect(radio.required()).toBe(true);
        expect(radio.errors()).toEqual([expect.objectContaining({ key: 'required' })]);
      }
    });

    it('todos ficam aria-invalid só depois de touched', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      await fixture.whenStable();

      for (const input of inputs(fixture)) {
        expect(input.hasAttribute('aria-invalid')).toBe(false);
      }

      fixture.componentInstance.group.controls.plan.markAsTouched();
      await fixture.whenStable();

      for (const input of inputs(fixture)) {
        expect(input.getAttribute('aria-invalid')).toBe('true');
        expect(input.classList).toContain('kw-radio--invalid');
      }
    });

    it('fica inválido depois do submit e limpa no reset', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const formEl: HTMLFormElement = fixture.nativeElement.querySelector('form');
      await fixture.whenStable();

      formEl.dispatchEvent(new Event('submit', { cancelable: true }));
      await fixture.whenStable();

      for (const input of inputs(fixture)) {
        expect(input.getAttribute('aria-invalid')).toBe('true');
      }

      formEl.dispatchEvent(new Event('reset', { cancelable: true }));
      await fixture.whenStable();

      for (const input of inputs(fixture)) {
        expect(input.hasAttribute('aria-invalid')).toBe(false);
      }
    });

    it('ao destruir, não deixa assinatura pendente no controle nem no form', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      await fixture.whenStable();

      const control = fixture.componentInstance.group.controls.plan;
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

  it('atributo required com ngModel: required() é true', async () => {
    const fixture = TestBed.createComponent(TemplateHost);
    await fixture.whenStable();

    for (const radio of radios(fixture)) {
      expect(radio.required()).toBe(true);
    }
  });

  describe('Signal Forms', () => {
    it('clicar atualiza o model, required() é true e fica inválido depois de touched', async () => {
      const fixture = TestBed.createComponent(SignalHost);
      const host = fixture.componentInstance;
      await fixture.whenStable();

      for (const radio of radios(fixture)) {
        expect(radio.required()).toBe(true);
      }
      expect(inputs(fixture)[0].hasAttribute('aria-invalid')).toBe(false);

      host.planForm.plan().markAsTouched();
      await fixture.whenStable();

      for (const input of inputs(fixture)) {
        expect(input.getAttribute('aria-invalid')).toBe('true');
      }

      inputs(fixture)[2].click();
      await fixture.whenStable();

      expect(host.model().plan).toBe('team');
      for (const input of inputs(fixture)) {
        expect(input.hasAttribute('aria-invalid')).toBe(false);
      }
    });
  });
});
