import { Component, createEnvironmentInjector, EnvironmentInjector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { KwIcon } from './icon';
import { KW_ICONS, provideKwIcons } from './providers/icons.provider';
import { KwIconSize } from './types/icon.types';

@Component({
  selector: 'kw-test-icon-host',
  imports: [KwIcon],
  template: `<kw-icon [name]="name()" [size]="size()" [label]="label()" />`,
})
class IconHost {
  readonly name = signal('plus');
  readonly size = signal<KwIconSize | undefined>(undefined);
  readonly label = signal<string | undefined>(undefined);
}

@Component({
  selector: 'kw-test-icon-local-host',
  imports: [KwIcon],
  providers: [provideKwIcons({ local: '<path d="M2 2"/>' })],
  template: `<kw-icon name="plus" id="a" /><kw-icon name="local" id="b" />`,
})
class LocalProvidersHost {}

describe('KwIcon', () => {
  const PLUS = '<path d="M12 5v14M5 12h14"/>';

  const setup = async (providers = [provideKwIcons({ plus: PLUS })]) => {
    TestBed.configureTestingModule({ providers });
    const fixture = TestBed.createComponent(IconHost);
    await fixture.whenStable();
    const el = fixture.nativeElement.querySelector('kw-icon') as HTMLElement;
    return { fixture, el };
  };

  it('renderiza o SVG de um nome registrado', async () => {
    const { el } = await setup();

    expect(el.querySelector('svg')).not.toBeNull();
    expect(el.querySelector('svg path')?.getAttribute('d')).toBe('M12 5v14M5 12h14');
  });

  it('não renderiza nada e avisa no console para nome ausente', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { fixture, el } = await setup();

    fixture.componentInstance.name.set('ausente');
    await fixture.whenStable();

    expect(el.querySelector('svg')).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"ausente"'));
    warn.mockRestore();
  });

  it('é decorativo (aria-hidden) sem label', async () => {
    const { el } = await setup();

    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.hasAttribute('role')).toBe(false);
    expect(el.hasAttribute('aria-label')).toBe(false);
  });

  it('usa role="img" e aria-label com label', async () => {
    const { fixture, el } = await setup();

    fixture.componentInstance.label.set('Adicionar');
    await fixture.whenStable();

    expect(el.getAttribute('role')).toBe('img');
    expect(el.getAttribute('aria-label')).toBe('Adicionar');
    expect(el.hasAttribute('aria-hidden')).toBe(false);
  });

  it('só aplica a classe de tamanho quando size é informado', async () => {
    const { fixture, el } = await setup();
    expect(el.className).toBe('kw-icon');

    fixture.componentInstance.size.set('sm');
    await fixture.whenStable();
    expect(el.classList.contains('kw-icon--sm')).toBe(true);

    fixture.componentInstance.size.set(undefined);
    await fixture.whenStable();
    expect(/kw-icon--/.test(el.className)).toBe(false);
  });

  it('com dois provideKwIcons no mesmo injetor, o último vence em nome repetido', async () => {
    const { el } = await setup([
      provideKwIcons({ plus: '<path d="M1 1"/>' }),
      provideKwIcons({ plus: '<path d="M9 9"/>' }),
    ]);

    expect(el.querySelector('path')?.getAttribute('d')).toBe('M9 9');
  });

  it('soma ao registro do pai num EnvironmentInjector filho, e o filho vence em nome repetido', () => {
    TestBed.configureTestingModule({
      providers: [provideKwIcons({ plus: PLUS, shared: '<path d="M1 1"/>' })],
    });
    const parent = TestBed.inject(EnvironmentInjector);
    const child = createEnvironmentInjector(
      [provideKwIcons({ local: '<path d="M2 2"/>', shared: '<path d="M3 3"/>' })],
      parent,
    );

    expect(child.get(KW_ICONS)).toEqual({
      plus: PLUS,
      shared: '<path d="M3 3"/>',
      local: '<path d="M2 2"/>',
    });
    expect(parent.get(KW_ICONS)).toEqual({ plus: PLUS, shared: '<path d="M1 1"/>' });
  });

  it('enxerga os ícones do pai a partir de providers de componente (element injector)', async () => {
    TestBed.configureTestingModule({ providers: [provideKwIcons({ plus: PLUS })] });
    const fixture = TestBed.createComponent(LocalProvidersHost);
    await fixture.whenStable();

    const inherited = fixture.nativeElement.querySelector('#a') as HTMLElement;
    const local = fixture.nativeElement.querySelector('#b') as HTMLElement;
    expect(inherited.querySelector('svg path')?.getAttribute('d')).toBe('M12 5v14M5 12h14');
    expect(local.querySelector('svg path')?.getAttribute('d')).toBe('M2 2');
  });
});
