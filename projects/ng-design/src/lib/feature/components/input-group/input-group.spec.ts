import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { KwButton } from '../button/button';
import { KwHint } from '../form-field/directives/hint';
import { KwLabel } from '../form-field/directives/label';
import { KwFormField } from '../form-field/form-field';
import { KwInput } from '../input/input';
import { KwInputGroup } from './input-group';

@Component({
  selector: 'kw-test-group-order-host',
  imports: [KwInputGroup, KwInput],
  template: `
    <kw-input-group>
      <span kw-suffix>.00</span>
      <input kw-input [valid]="false" />
      <span kw-prefix>$</span>
    </kw-input-group>
  `,
})
class OrderHost {}

@Component({
  selector: 'kw-test-group-field-host',
  imports: [KwInputGroup, KwInput, KwFormField, KwLabel, KwHint, KwButton],
  template: `
    <kw-form-field>
      <label kw-label>Senha</label>
      <kw-input-group>
        <input kw-input />
        <button kw-button kw-suffix iconOnly size="sm" type="button" (click)="clicks = clicks + 1">
          x
        </button>
      </kw-input-group>
      <span kw-hint>Mínimo de 8.</span>
    </kw-form-field>
  `,
})
class FieldHost {
  clicks = 0;
}

describe('KwInputGroup', () => {
  it('aplica a classe e projeta prefixo, input e sufixo nessa ordem', async () => {
    const fixture = TestBed.createComponent(OrderHost);
    await fixture.whenStable();

    const group: HTMLElement = fixture.nativeElement.querySelector('kw-input-group');
    expect(group.classList).toContain('kw-input-group');
    const tags = Array.from(group.children).map((child) =>
      child.hasAttribute('kw-prefix')
        ? 'prefix'
        : child.hasAttribute('kw-suffix')
          ? 'suffix'
          : 'input',
    );
    expect(tags).toEqual(['prefix', 'input', 'suffix']);
  });

  it('o input inválido dentro do grupo recebe kw-input--invalid', async () => {
    const fixture = TestBed.createComponent(OrderHost);
    await fixture.whenStable();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('.kw-input-group input');
    expect(input.classList).toContain('kw-input--invalid');
  });

  describe('dentro do kw-form-field', () => {
    it('liga o label ao input e inclui o hint no aria-describedby', async () => {
      const fixture = TestBed.createComponent(FieldHost);
      await fixture.whenStable();

      const el: HTMLElement = fixture.nativeElement;
      const input = el.querySelector('input') as HTMLInputElement;
      const label = el.querySelector('label[kw-label]') as HTMLLabelElement;
      const hint = el.querySelector('[kw-hint]') as HTMLElement;

      expect(input.id).not.toBe('');
      expect(label.htmlFor).toBe(input.id);
      expect(input.getAttribute('aria-describedby')).toContain(hint.id);
    });

    it('o botão de sufixo recebe clique e não rouba id nem aria-describedby', async () => {
      const fixture = TestBed.createComponent(FieldHost);
      await fixture.whenStable();

      const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
      const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;

      button.click();
      await fixture.whenStable();

      expect(fixture.componentInstance.clicks).toBe(1);
      expect(button.id).not.toBe(input.id);
      expect(button.hasAttribute('aria-describedby')).toBe(false);
    });
  });
});
