import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  FormControl,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { FormField, form, minLength, required } from '@angular/forms/signals';

import { KwInput } from '../input/input';
import { KwError } from './directives/error';
import { KwFieldControl } from './directives/field-control';
import { KwHint } from './directives/hint';
import { KwLabel } from './directives/label';
import { KwFormField } from './form-field';
import { provideKwErrorMessages } from './providers/error-messages.provider';

@Component({
  selector: 'kw-test-two-fields-host',
  imports: [KwFormField, KwLabel, KwInput, KwHint],
  template: `
    <kw-form-field class="first">
      <label kw-label>Nome</label>
      <input kw-input />
      <span kw-hint>Como no documento.</span>
    </kw-form-field>
    <kw-form-field class="second">
      <label kw-label>Sobrenome</label>
      <input kw-input id="sobrenome" aria-describedby="extra" />
      <span kw-hint>Opcional.</span>
    </kw-form-field>
  `,
})
class TwoFieldsHost {}

@Component({
  selector: 'kw-test-reactive-field-host',
  imports: [KwFormField, KwLabel, KwInput, KwHint, KwError, ReactiveFormsModule],
  template: `
    <kw-form-field>
      <label kw-label>E-mail</label>
      <input kw-input [formControl]="control" />
      <span kw-hint>Usado só para contato.</span>
      @if (projected()) {
        <span kw-error>Erro projetado.</span>
      }
    </kw-form-field>
  `,
})
class ReactiveFieldHost {
  readonly control = new FormControl('', [Validators.required, Validators.minLength(5)]);
  readonly projected = signal(false);
}

@Component({
  selector: 'kw-test-signal-field-host',
  imports: [KwFormField, KwLabel, KwInput, FormField],
  template: `
    <kw-form-field>
      <label kw-label>E-mail</label>
      <input kw-input [formField]="userForm.email" />
    </kw-form-field>
  `,
})
class SignalFieldHost {
  readonly model = signal({ email: '' });
  readonly userForm = form(this.model, (p) => {
    required(p.email, { message: 'Informe o e-mail' });
    minLength(p.email, 5);
  });
}

@Component({
  selector: 'kw-test-required-host',
  imports: [KwFormField, KwLabel, KwInput, ReactiveFormsModule],
  template: `
    <kw-form-field class="validators">
      <label kw-label>Validators</label>
      <input kw-input [formControl]="control" />
    </kw-form-field>
    <kw-form-field class="attribute">
      <label kw-label>Atributo</label>
      <input kw-input required />
    </kw-form-field>
    <kw-form-field class="optional">
      <label kw-label>Opcional</label>
      <input kw-input />
    </kw-form-field>
  `,
})
class RequiredHost {
  readonly control = new FormControl('', [Validators.required]);
}

@Component({
  selector: 'kw-test-template-driven-host',
  imports: [KwFormField, KwLabel, KwInput, FormsModule],
  template: `
    <form>
      <kw-form-field>
        <label kw-label>Nome</label>
        <input kw-input name="nome" ngModel required />
      </kw-form-field>
    </form>
  `,
})
class TemplateDrivenHost {}

@Component({
  selector: 'kw-test-custom-control-host',
  imports: [KwFormField, KwLabel, KwHint, KwFieldControl, ReactiveFormsModule],
  template: `
    <kw-form-field>
      <label kw-label>País</label>
      <select kwFieldControl [formControl]="control">
        <option value="">Escolha</option>
        <option value="br">Brasil</option>
      </select>
      <span kw-hint>Onde você mora.</span>
    </kw-form-field>
  `,
})
class CustomControlHost {
  readonly control = new FormControl('', [Validators.required]);
}

@Component({
  selector: 'kw-test-forced-host',
  imports: [KwFormField, KwLabel, KwInput],
  template: `
    <kw-form-field>
      <label kw-label>Código</label>
      <input kw-input [valid]="valid()" />
    </kw-form-field>
  `,
})
class ForcedHost {
  readonly valid = signal<boolean | undefined>(undefined);
}

describe('KwFormField', () => {
  const query = <T extends Element>(root: HTMLElement, selector: string): T => {
    const element = root.querySelector<T>(selector);
    if (!element) throw new Error(`Elemento não encontrado: ${selector}`);
    return element;
  };

  describe('ids', () => {
    it('gera ids únicos por campo e liga o for do label ao id do input', async () => {
      const fixture = TestBed.createComponent(TwoFieldsHost);
      await fixture.whenStable();
      const root: HTMLElement = fixture.nativeElement;

      const firstInput = query<HTMLInputElement>(root, '.first input');
      const firstLabel = query<HTMLLabelElement>(root, '.first label');
      const firstHint = query<HTMLElement>(root, '.first [kw-hint]');
      const secondHint = query<HTMLElement>(root, '.second [kw-hint]');

      expect(firstInput.id).toBeTruthy();
      expect(firstLabel.htmlFor).toBe(firstInput.id);
      expect(firstHint.id).toBeTruthy();
      expect(firstHint.id).not.toBe(secondHint.id);
      expect(firstInput.getAttribute('aria-describedby')).toBe(firstHint.id);
    });

    it('usa o id do consumidor e mescla o aria-describedby estático com o hint', async () => {
      const fixture = TestBed.createComponent(TwoFieldsHost);
      await fixture.whenStable();
      const root: HTMLElement = fixture.nativeElement;

      const input = query<HTMLInputElement>(root, '.second input');
      const label = query<HTMLLabelElement>(root, '.second label');
      const hint = query<HTMLElement>(root, '.second [kw-hint]');

      expect(input.id).toBe('sobrenome');
      expect(label.htmlFor).toBe('sobrenome');
      expect(input.getAttribute('aria-describedby')).toBe(`extra ${hint.id}`);
    });
  });

  describe('estado inválido', () => {
    it('mantém o hint visível e no aria-describedby junto com o erro', async () => {
      TestBed.configureTestingModule({
        providers: [provideKwErrorMessages({ required: 'Obrigatório.' })],
      });
      const fixture = TestBed.createComponent(ReactiveFieldHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      fixture.componentInstance.control.markAsTouched();
      await fixture.whenStable();

      const input = query<HTMLInputElement>(root, 'input');
      const hint = query<HTMLElement>(root, '[kw-hint]');
      const error = query<HTMLElement>(root, '.kw-form-field__errors .kw-error');

      expect(query<HTMLElement>(root, 'kw-form-field').classList).toContain(
        'kw-form-field--invalid',
      );
      expect(hint.isConnected).toBe(true);
      expect(input.getAttribute('aria-describedby')).toBe(`${hint.id} ${error.id}`);
      expect(input.getAttribute('aria-invalid')).toBe('true');
    });

    it('só marca aria-invalid depois de touched', async () => {
      const fixture = TestBed.createComponent(ReactiveFieldHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      const input = query<HTMLInputElement>(root, 'input');
      expect(input.hasAttribute('aria-invalid')).toBe(false);
      expect(query<HTMLElement>(root, 'kw-form-field').classList).not.toContain(
        'kw-form-field--invalid',
      );
    });

    it('mostra o erro depois do submit do NgForm (template-driven)', async () => {
      TestBed.configureTestingModule({
        providers: [provideKwErrorMessages({ required: 'Obrigatório.' })],
      });
      const fixture = TestBed.createComponent(TemplateDrivenHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      const input = query<HTMLInputElement>(root, 'input');
      expect(input.hasAttribute('aria-invalid')).toBe(false);

      query<HTMLFormElement>(root, 'form').dispatchEvent(new Event('submit', { cancelable: true }));
      await fixture.whenStable();

      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(query<HTMLElement>(root, '.kw-form-field__errors').textContent).toContain(
        'Obrigatório.',
      );
    });

    it('valid forçado marca o campo inválido sem interação', async () => {
      TestBed.configureTestingModule({
        providers: [provideKwErrorMessages({ default: 'Valor inválido.' })],
      });
      const fixture = TestBed.createComponent(ForcedHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      fixture.componentInstance.valid.set(false);
      await fixture.whenStable();

      const field = query<HTMLElement>(root, 'kw-form-field');
      expect(field.classList).toContain('kw-form-field--invalid');
      expect(query<HTMLElement>(root, 'input').getAttribute('aria-invalid')).toBe('true');
    });
  });

  describe('obrigatório', () => {
    it('marca aria-required e o asterisco com Validators.required e com o atributo required', async () => {
      const fixture = TestBed.createComponent(RequiredHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      for (const selector of ['.validators', '.attribute']) {
        expect(query<HTMLElement>(root, `${selector} input`).getAttribute('aria-required')).toBe(
          'true',
        );
        expect(query<HTMLElement>(root, `${selector} label`).classList).toContain(
          'kw-label--required',
        );
      }

      expect(query<HTMLElement>(root, '.optional input').hasAttribute('aria-required')).toBe(false);
      expect(query<HTMLElement>(root, '.optional label').classList).not.toContain(
        'kw-label--required',
      );
    });

    it('marca aria-required e o asterisco com o required() do Signal Forms', async () => {
      const fixture = TestBed.createComponent(SignalFieldHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      expect(query<HTMLElement>(root, 'input').getAttribute('aria-required')).toBe('true');
      expect(query<HTMLElement>(root, 'label').classList).toContain('kw-label--required');
    });
  });

  describe('mensagens', () => {
    it('usa o message do erro do Signal Forms sem provideKwErrorMessages', async () => {
      const fixture = TestBed.createComponent(SignalFieldHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      fixture.componentInstance.userForm.email().markAsTouched();
      await fixture.whenStable();

      expect(query<HTMLElement>(root, '.kw-form-field__errors').textContent?.trim()).toBe(
        'Informe o e-mail',
      );
    });

    it('error.message tem prioridade sobre o provider', async () => {
      TestBed.configureTestingModule({
        providers: [provideKwErrorMessages({ required: 'Do provider.' })],
      });
      const fixture = TestBed.createComponent(SignalFieldHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      fixture.componentInstance.userForm.email().markAsTouched();
      await fixture.whenStable();

      expect(query<HTMLElement>(root, '.kw-form-field__errors').textContent?.trim()).toBe(
        'Informe o e-mail',
      );
    });

    it('usa a mensagem do provider pela chave', async () => {
      TestBed.configureTestingModule({
        providers: [provideKwErrorMessages({ required: 'Campo obrigatório.' })],
      });
      const fixture = TestBed.createComponent(ReactiveFieldHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      fixture.componentInstance.control.markAsTouched();
      await fixture.whenStable();

      expect(query<HTMLElement>(root, '.kw-form-field__errors').textContent?.trim()).toBe(
        'Campo obrigatório.',
      );
    });

    it('usa a função do provider com os params do erro', async () => {
      TestBed.configureTestingModule({
        providers: [
          provideKwErrorMessages({
            minlength: ({ requiredLength }) => `Use ao menos ${requiredLength} caracteres.`,
          }),
        ],
      });
      const fixture = TestBed.createComponent(ReactiveFieldHost);
      const root: HTMLElement = fixture.nativeElement;
      const control = fixture.componentInstance.control;
      await fixture.whenStable();

      control.setValue('abc');
      control.markAsTouched();
      await fixture.whenStable();

      expect(query<HTMLElement>(root, '.kw-form-field__errors').textContent?.trim()).toBe(
        'Use ao menos 5 caracteres.',
      );
    });

    it('usa o default do provider quando a chave não existe', async () => {
      TestBed.configureTestingModule({
        providers: [provideKwErrorMessages({ default: 'Valor inválido.' })],
      });
      const fixture = TestBed.createComponent(ReactiveFieldHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      fixture.componentInstance.control.markAsTouched();
      await fixture.whenStable();

      expect(query<HTMLElement>(root, '.kw-form-field__errors').textContent?.trim()).toBe(
        'Valor inválido.',
      );
    });

    it('kw-error projetado suprime a mensagem automática', async () => {
      TestBed.configureTestingModule({
        providers: [provideKwErrorMessages({ required: 'Automática.' })],
      });
      const fixture = TestBed.createComponent(ReactiveFieldHost);
      const host = fixture.componentInstance;
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      host.projected.set(true);
      host.control.markAsTouched();
      await fixture.whenStable();

      const errors = query<HTMLElement>(root, '.kw-form-field__errors');
      const projected = query<HTMLElement>(root, '[kw-error]');
      expect(errors.textContent).toContain('Erro projetado.');
      expect(errors.textContent).not.toContain('Automática.');
      expect(errors.contains(projected)).toBe(true);
      expect(query<HTMLElement>(root, 'input').getAttribute('aria-describedby')).toContain(
        projected.id,
      );
    });

    it('avisa no console, em dev, quando o campo fica inválido sem mensagem', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const fixture = TestBed.createComponent(ReactiveFieldHost);
      await fixture.whenStable();

      expect(warn).not.toHaveBeenCalled();

      fixture.componentInstance.control.markAsTouched();
      await fixture.whenStable();

      expect(warn).toHaveBeenCalledTimes(1);
      expect(String(warn.mock.calls[0][0])).toContain('sem mensagem de erro');
      warn.mockRestore();
    });

    it('não avisa quando há mensagem', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const fixture = TestBed.createComponent(SignalFieldHost);
      await fixture.whenStable();

      fixture.componentInstance.userForm.email().markAsTouched();
      await fixture.whenStable();

      expect(warn).not.toHaveBeenCalled();
      warn.mockRestore();
    });
  });

  describe('região viva', () => {
    it('o contêiner aria-live existe antes do erro e recebe a mensagem', async () => {
      TestBed.configureTestingModule({
        providers: [provideKwErrorMessages({ required: 'Obrigatório.' })],
      });
      const fixture = TestBed.createComponent(ReactiveFieldHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      const region = query<HTMLElement>(root, '.kw-form-field__errors');
      expect(region.getAttribute('aria-live')).toBe('polite');
      expect(region.textContent?.trim()).toBe('');

      fixture.componentInstance.control.markAsTouched();
      await fixture.whenStable();

      expect(query<HTMLElement>(root, '.kw-form-field__errors')).toBe(region);
      expect(region.textContent?.trim()).toBe('Obrigatório.');
    });
  });

  describe('controle próprio com kwFieldControl', () => {
    it('integra um select nativo: id, for, aria-describedby, obrigatório e erro', async () => {
      TestBed.configureTestingModule({
        providers: [provideKwErrorMessages({ required: 'Escolha um país.' })],
      });
      const fixture = TestBed.createComponent(CustomControlHost);
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      const select = query<HTMLSelectElement>(root, 'select');
      const label = query<HTMLLabelElement>(root, 'label');
      const hint = query<HTMLElement>(root, '[kw-hint]');

      expect(select.id).toBeTruthy();
      expect(label.htmlFor).toBe(select.id);
      expect(select.getAttribute('aria-describedby')).toBe(hint.id);
      expect(select.getAttribute('aria-required')).toBe('true');
      expect(label.classList).toContain('kw-label--required');

      fixture.componentInstance.control.markAsTouched();
      await fixture.whenStable();

      expect(select.getAttribute('aria-invalid')).toBe('true');
      expect(query<HTMLElement>(root, '.kw-form-field__errors').textContent?.trim()).toBe(
        'Escolha um país.',
      );
    });
  });

  describe('erros reactive normalizados', () => {
    it('aceita erros de validador próprio com chave em camelCase', async () => {
      TestBed.configureTestingModule({
        providers: [provideKwErrorMessages({ notallowed: 'Valor não permitido.' })],
      });
      const fixture = TestBed.createComponent(ReactiveFieldHost);
      const control = fixture.componentInstance.control;
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      control.setValidators((): ValidationErrors => ({ notAllowed: true }));
      control.updateValueAndValidity();
      control.markAsTouched();
      await fixture.whenStable();

      expect(query<HTMLElement>(root, '.kw-form-field__errors').textContent?.trim()).toBe(
        'Valor não permitido.',
      );
    });
  });
});
