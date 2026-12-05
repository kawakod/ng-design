import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';

import { KwCheckbox } from '../checkbox/checkbox';
import { KwChoice } from '../choice/choice';
import { KwError } from '../form-field/directives/error';
import { KwHint } from '../form-field/directives/hint';
import { provideKwErrorMessages } from '../form-field/providers/error-messages.provider';
import { KwRadio } from '../radio/radio';
import { KwChoiceGroup } from './choice-group';
import { KwLegend } from './directives/legend';

@Component({
  selector: 'kw-test-choice-group-reactive-host',
  imports: [KwChoiceGroup, KwLegend, KwRadio, KwHint, KwError, ReactiveFormsModule],
  template: `
    <form [formGroup]="group">
      <fieldset kw-choice-group aria-describedby="extra">
        <legend kw-legend>Role</legend>
        <label><input kw-radio type="radio" formControlName="role" value="admin" /> Admin</label>
        <label><input kw-radio type="radio" formControlName="role" value="editor" /> Editor</label>
        <span kw-hint>Sets what the user can do.</span>
        @if (projected()) {
          <span kw-error>Choose a role.</span>
        }
      </fieldset>
    </form>
    <span kw-hint class="outside">Outside any container.</span>
  `,
})
class ReactiveHost {
  readonly group = new FormGroup({ role: new FormControl('', [Validators.required]) });
  readonly projected = signal(false);
}

@Component({
  selector: 'kw-test-choice-group-optional-host',
  imports: [KwChoiceGroup, KwLegend, KwRadio],
  template: `
    <fieldset kw-choice-group>
      <legend kw-legend id="size-legend">Size</legend>
      <label><input kw-radio type="radio" name="size" value="s" /> S</label>
      <label><input kw-radio type="radio" name="size" value="m" /> M</label>
    </fieldset>
  `,
})
class OptionalHost {}

@Component({
  selector: 'kw-test-choice-group-template-host',
  imports: [KwChoiceGroup, KwLegend, KwRadio, FormsModule],
  template: `
    <form>
      <fieldset kw-choice-group>
        <legend kw-legend>Plan</legend>
        <label>
          <input kw-radio type="radio" name="plan" value="free" [(ngModel)]="plan" required />
          Free
        </label>
        <label>
          <input kw-radio type="radio" name="plan" value="pro" [(ngModel)]="plan" required />
          Pro
        </label>
      </fieldset>
    </form>
  `,
})
class TemplateHost {
  plan = '';
}

@Component({
  selector: 'kw-test-choice-group-signal-host',
  imports: [KwChoiceGroup, KwLegend, KwRadio, FormField],
  template: `
    <fieldset kw-choice-group>
      <legend kw-legend>Plan</legend>
      <label><input kw-radio type="radio" value="free" [formField]="planForm.plan" /> Free</label>
      <label><input kw-radio type="radio" value="pro" [formField]="planForm.plan" /> Pro</label>
    </fieldset>
  `,
})
class SignalHost {
  readonly model = signal({ plan: '' });
  readonly planForm = form(this.model, (p) => {
    required(p.plan, { message: 'Pick a plan.' });
  });
}

@Component({
  selector: 'kw-test-choice-group-checkbox-host',
  imports: [KwChoiceGroup, KwLegend, KwCheckbox, KwHint, KwError, ReactiveFormsModule],
  template: `
    <fieldset kw-choice-group [valid]="valid()" [formGroup]="modules">
      <legend kw-legend>Modules</legend>
      <label><input kw-checkbox type="checkbox" formControlName="reports" /> Reports</label>
      <label><input kw-checkbox type="checkbox" formControlName="billing" /> Billing</label>
      <span kw-hint>Pick at least one.</span>
      <span kw-error>Choose at least one module.</span>
    </fieldset>
  `,
})
class CheckboxHost {
  readonly valid = signal<boolean | undefined>(undefined);
  readonly modules = new FormGroup({
    reports: new FormControl(false, { nonNullable: true }),
    billing: new FormControl(false, { nonNullable: true }),
  });
}

@Component({
  selector: 'kw-test-choice-group-cards-host',
  imports: [KwChoiceGroup, KwLegend, KwChoice, KwRadio, ReactiveFormsModule],
  template: `
    <fieldset kw-choice-group>
      <legend kw-legend>Layout</legend>
      <label kw-choice hideControl>
        <input kw-radio type="radio" [formControl]="layout" value="grid" /> Grid
      </label>
      <label kw-choice hideControl>
        <input kw-radio type="radio" [formControl]="layout" value="list" /> List
      </label>
    </fieldset>
  `,
})
class CardsHost {
  readonly layout = new FormControl('', [Validators.required]);
}

describe('KwChoiceGroup', () => {
  const query = <T extends Element>(root: HTMLElement, selector: string): T => {
    const element = root.querySelector<T>(selector);
    if (!element) throw new Error(`Elemento não encontrado: ${selector}`);
    return element;
  };

  describe('papel e nome', () => {
    it('com radios: role="radiogroup" e aria-labelledby igual ao id do legend', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      const group = query<HTMLFieldSetElement>(root, 'fieldset');
      const legend = query<HTMLLegendElement>(root, 'legend');

      expect(group.getAttribute('role')).toBe('radiogroup');
      expect(legend.id).toBeTruthy();
      expect(group.getAttribute('aria-labelledby')).toBe(legend.id);
      expect(group.firstElementChild).toBe(legend);
    });

    it('mantém o id estático do legend', async () => {
      const fixture = TestBed.createComponent(OptionalHost);
      await fixture.whenStable();

      const group = query<HTMLFieldSetElement>(fixture.nativeElement, 'fieldset');
      expect(group.getAttribute('aria-labelledby')).toBe('size-legend');
    });

    it('só com checkboxes: sem role e sem aria-required', async () => {
      const fixture = TestBed.createComponent(CheckboxHost);
      await fixture.whenStable();

      const group = query<HTMLFieldSetElement>(fixture.nativeElement, 'fieldset');
      expect(group.hasAttribute('role')).toBe(false);
      expect(group.hasAttribute('aria-required')).toBe(false);
    });
  });

  describe('obrigatório', () => {
    it('Validators.required marca aria-required e o asterisco do legend', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      expect(query<HTMLElement>(root, 'fieldset').getAttribute('aria-required')).toBe('true');
      expect(query<HTMLElement>(root, 'legend').classList).toContain('kw-legend--required');
    });

    it('atributo required com ngModel marca aria-required e o asterisco', async () => {
      const fixture = TestBed.createComponent(TemplateHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      expect(query<HTMLElement>(root, 'fieldset').getAttribute('aria-required')).toBe('true');
      expect(query<HTMLElement>(root, 'legend').classList).toContain('kw-legend--required');
    });

    it('required() do Signal Forms marca aria-required e o asterisco', async () => {
      const fixture = TestBed.createComponent(SignalHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      expect(query<HTMLElement>(root, 'fieldset').getAttribute('aria-required')).toBe('true');
      expect(query<HTMLElement>(root, 'legend').classList).toContain('kw-legend--required');
    });

    it('grupo opcional não tem aria-required nem asterisco', async () => {
      const fixture = TestBed.createComponent(OptionalHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      expect(query<HTMLElement>(root, 'fieldset').hasAttribute('aria-required')).toBe(false);
      expect(query<HTMLElement>(root, 'legend').classList).not.toContain('kw-legend--required');
    });
  });

  describe('inválido', () => {
    it('aria-invalid só depois de touched', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const group = query<HTMLElement>(fixture.nativeElement, 'fieldset');
      await fixture.whenStable();

      expect(group.hasAttribute('aria-invalid')).toBe(false);
      expect(group.classList).not.toContain('kw-choice-group--invalid');

      fixture.componentInstance.group.controls.role.markAsTouched();
      await fixture.whenStable();

      expect(group.getAttribute('aria-invalid')).toBe('true');
      expect(group.classList).toContain('kw-choice-group--invalid');
    });

    it('aria-invalid depois de dirty', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const group = query<HTMLElement>(fixture.nativeElement, 'fieldset');
      await fixture.whenStable();

      fixture.componentInstance.group.controls.role.markAsDirty();
      await fixture.whenStable();

      expect(group.getAttribute('aria-invalid')).toBe('true');
    });

    it('aria-invalid depois do submit; some no reset', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const root: HTMLElement = fixture.nativeElement;
      const group = query<HTMLElement>(root, 'fieldset');
      const formEl = query<HTMLFormElement>(root, 'form');
      await fixture.whenStable();

      formEl.dispatchEvent(new Event('submit', { cancelable: true }));
      await fixture.whenStable();

      expect(group.getAttribute('aria-invalid')).toBe('true');

      formEl.dispatchEvent(new Event('reset', { cancelable: true }));
      await fixture.whenStable();

      expect(group.hasAttribute('aria-invalid')).toBe(false);
    });
  });

  describe('mensagens', () => {
    it('usa a mensagem do provider pela chave', async () => {
      TestBed.configureTestingModule({
        providers: [provideKwErrorMessages({ required: 'Choose an option.' })],
      });
      const fixture = TestBed.createComponent(ReactiveHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      fixture.componentInstance.group.controls.role.markAsTouched();
      await fixture.whenStable();

      expect(query<HTMLElement>(root, '.kw-choice-group__errors').textContent?.trim()).toBe(
        'Choose an option.',
      );
    });

    it('usa o default do provider quando a chave não existe', async () => {
      TestBed.configureTestingModule({
        providers: [provideKwErrorMessages({ default: 'Invalid value.' })],
      });
      const fixture = TestBed.createComponent(ReactiveHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      fixture.componentInstance.group.controls.role.markAsTouched();
      await fixture.whenStable();

      expect(query<HTMLElement>(root, '.kw-choice-group__errors').textContent?.trim()).toBe(
        'Invalid value.',
      );
    });

    it('o message do Signal Forms tem prioridade sobre o provider', async () => {
      TestBed.configureTestingModule({
        providers: [provideKwErrorMessages({ required: 'From the provider.' })],
      });
      const fixture = TestBed.createComponent(SignalHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      fixture.componentInstance.planForm.plan().markAsTouched();
      await fixture.whenStable();

      expect(query<HTMLElement>(root, '.kw-choice-group__errors').textContent?.trim()).toBe(
        'Pick a plan.',
      );
    });

    it('kw-error projetado suprime a mensagem automática', async () => {
      TestBed.configureTestingModule({
        providers: [provideKwErrorMessages({ required: 'Automatic.' })],
      });
      const fixture = TestBed.createComponent(ReactiveHost);
      const host = fixture.componentInstance;
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      host.projected.set(true);
      host.group.controls.role.markAsTouched();
      await fixture.whenStable();

      const errors = query<HTMLElement>(root, '.kw-choice-group__errors');
      const projected = query<HTMLElement>(root, '[kw-error]');
      expect(errors.textContent).toContain('Choose a role.');
      expect(errors.textContent).not.toContain('Automatic.');
      expect(errors.contains(projected)).toBe(true);
    });

    it('avisa no console, em dev, quando o grupo fica inválido sem mensagem', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const fixture = TestBed.createComponent(ReactiveHost);
      await fixture.whenStable();

      expect(warn).not.toHaveBeenCalled();

      fixture.componentInstance.group.controls.role.markAsTouched();
      await fixture.whenStable();

      expect(warn).toHaveBeenCalledTimes(1);
      expect(String(warn.mock.calls[0][0])).toContain('[kw-choice-group]');
      warn.mockRestore();
    });

    it('não avisa quando há mensagem', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const fixture = TestBed.createComponent(SignalHost);
      await fixture.whenStable();

      fixture.componentInstance.planForm.plan().markAsTouched();
      await fixture.whenStable();

      expect(warn).not.toHaveBeenCalled();
      warn.mockRestore();
    });
  });

  describe('aria-describedby', () => {
    it('estático + hints sempre; erros só com o grupo inválido', async () => {
      TestBed.configureTestingModule({
        providers: [provideKwErrorMessages({ required: 'Choose an option.' })],
      });
      const fixture = TestBed.createComponent(ReactiveHost);
      const root: HTMLElement = fixture.nativeElement;
      const group = query<HTMLElement>(root, 'fieldset');
      await fixture.whenStable();

      const hint = query<HTMLElement>(root, 'fieldset [kw-hint]');
      expect(group.getAttribute('aria-describedby')).toBe(`extra ${hint.id}`);

      fixture.componentInstance.group.controls.role.markAsTouched();
      await fixture.whenStable();

      const error = query<HTMLElement>(root, '.kw-choice-group__errors .kw-error');
      expect(error.id).toBeTruthy();
      expect(group.getAttribute('aria-describedby')).toBe(`extra ${hint.id} ${error.id}`);
    });

    it('a região aria-live existe antes do erro e recebe a mensagem', async () => {
      TestBed.configureTestingModule({
        providers: [provideKwErrorMessages({ required: 'Choose an option.' })],
      });
      const fixture = TestBed.createComponent(ReactiveHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      const region = query<HTMLElement>(root, '.kw-choice-group__errors');
      expect(region.getAttribute('aria-live')).toBe('polite');
      expect(region.textContent?.trim()).toBe('');

      fixture.componentInstance.group.controls.role.markAsTouched();
      await fixture.whenStable();

      expect(query<HTMLElement>(root, '.kw-choice-group__errors')).toBe(region);
      expect(region.textContent?.trim()).toBe('Choose an option.');
    });
  });

  describe('ids de hint e erro', () => {
    it('hint e erro dentro do grupo recebem id; um hint fora de contêiner continua sem id', async () => {
      const fixture = TestBed.createComponent(ReactiveHost);
      const root: HTMLElement = fixture.nativeElement;
      fixture.componentInstance.projected.set(true);
      await fixture.whenStable();

      expect(query<HTMLElement>(root, 'fieldset [kw-hint]').id).toMatch(/^kw-hint-\d+$/);
      expect(query<HTMLElement>(root, 'fieldset [kw-error]').id).toMatch(/^kw-error-\d+$/);
      expect(query<HTMLElement>(root, '.outside').hasAttribute('id')).toBe(false);
    });

    it('um kw-checkbox dentro do grupo não recebe id gerado nem a descrição do grupo', async () => {
      const fixture = TestBed.createComponent(CheckboxHost);
      await fixture.whenStable();

      for (const checkbox of Array.from<HTMLInputElement>(
        fixture.nativeElement.querySelectorAll('input'),
      )) {
        expect(checkbox.hasAttribute('id')).toBe(false);
        expect(checkbox.hasAttribute('aria-describedby')).toBe(false);
      }
    });
  });

  it('valid forçado num grupo de checkboxes marca aria-invalid e liga o kw-error projetado', async () => {
    const fixture = TestBed.createComponent(CheckboxHost);
    const root: HTMLElement = fixture.nativeElement;
    const group = query<HTMLElement>(root, 'fieldset');
    await fixture.whenStable();

    const error = query<HTMLElement>(root, '[kw-error]');
    expect(group.hasAttribute('aria-invalid')).toBe(false);
    expect(group.getAttribute('aria-describedby')).not.toContain(error.id);

    fixture.componentInstance.valid.set(false);
    await fixture.whenStable();

    expect(group.getAttribute('aria-invalid')).toBe('true');
    expect(group.classList).toContain('kw-choice-group--invalid');
    expect(query<HTMLElement>(root, '.kw-choice-group__errors').contains(error)).toBe(true);
    expect(group.getAttribute('aria-describedby')).toContain(error.id);
  });

  it('enxerga os radios dentro de kw-choice: role, obrigatório e inválido', async () => {
    const fixture = TestBed.createComponent(CardsHost);
    const group = query<HTMLElement>(fixture.nativeElement, 'fieldset');
    await fixture.whenStable();

    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(group.getAttribute('aria-required')).toBe('true');
    expect(group.hasAttribute('aria-invalid')).toBe(false);

    fixture.componentInstance.layout.markAsTouched();
    await fixture.whenStable();

    expect(group.getAttribute('aria-invalid')).toBe('true');
  });
});
