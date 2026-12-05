import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwAvatar } from './avatar';
import { KwAvatarSize } from './types/avatar.types';

@Component({
  selector: 'kw-test-avatar-host',
  imports: [KwAvatar],
  template: `
    <kw-avatar
      class="extra"
      [name]="name()"
      [initials]="initials()"
      [src]="src()"
      [size]="size()"
      [decorative]="decorative()"
    />
  `,
})
class AvatarHost {
  readonly name = signal('Maria da Silva');
  readonly initials = signal<string | undefined>(undefined);
  readonly src = signal<string | null | undefined>(undefined);
  readonly size = signal<KwAvatarSize>('md');
  readonly decorative = signal(false);
}

describe('KwAvatar', () => {
  let fixture: ComponentFixture<AvatarHost>;
  let host: AvatarHost;
  let el: HTMLElement;

  const initialsEl = () => el.querySelector('.kw-avatar__initials') as HTMLElement;
  const imageEl = () => el.querySelector('img.kw-avatar__image') as HTMLImageElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(AvatarHost);
    host = fixture.componentInstance;
    el = fixture.nativeElement.querySelector('kw-avatar');
    await fixture.whenStable();
  });

  it('sem src mostra as iniciais com role img e aria-label igual a name', () => {
    expect(initialsEl().getAttribute('role')).toBe('img');
    expect(initialsEl().getAttribute('aria-label')).toBe('Maria da Silva');
  });

  it('calcula iniciais da primeira e da última palavra', async () => {
    const cases: [string, string][] = [
      ['Maria da Silva', 'MS'],
      ['John Michael Lee', 'JL'],
      ['Ana', 'A'],
      ['ana', 'A'],
      ['  Ana   Souza  ', 'AS'],
    ];

    for (const [name, expected] of cases) {
      host.name.set(name);
      await fixture.whenStable();
      expect(initialsEl().textContent?.trim()).toBe(expected);
    }
  });

  it('initials vence, com trim e sem forçar maiúsculas; em branco cai na regra automática', async () => {
    host.initials.set('AR');
    await fixture.whenStable();
    expect(initialsEl().textContent?.trim()).toBe('AR');

    host.initials.set(' ar ');
    await fixture.whenStable();
    expect(initialsEl().textContent?.trim()).toBe('ar');

    host.initials.set('  ');
    await fixture.whenStable();
    expect(initialsEl().textContent?.trim()).toBe('MS');
  });

  it('com src mostra a imagem com alt igual a name', async () => {
    host.src.set('/foto.png');
    await fixture.whenStable();

    expect(imageEl().getAttribute('alt')).toBe('Maria da Silva');
  });

  it('erro na imagem volta às iniciais e trocar src tenta de novo', async () => {
    host.src.set('/foto.png');
    await fixture.whenStable();

    imageEl().dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(imageEl()).toBeNull();
    expect(initialsEl()).not.toBeNull();

    host.src.set('/outra.png');
    await fixture.whenStable();
    expect(imageEl()).not.toBeNull();
  });

  it('imagem já quebrada na primeira renderização cai nas iniciais sem evento error', async () => {
    const complete = vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    const naturalWidth = vi
      .spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get')
      .mockReturnValue(0);

    try {
      const broken = TestBed.createComponent(AvatarHost);
      broken.componentInstance.src.set('/quebrada.png');
      await broken.whenStable();

      expect(broken.nativeElement.querySelector('img')).toBeNull();
      expect(broken.nativeElement.querySelector('.kw-avatar__initials')).not.toBeNull();
    } finally {
      complete.mockRestore();
      naturalWidth.mockRestore();
    }
  });

  it('decorative: img com alt vazio; iniciais com aria-hidden, sem role e sem aria-label', async () => {
    host.decorative.set(true);
    await fixture.whenStable();

    expect(initialsEl().getAttribute('aria-hidden')).toBe('true');
    expect(initialsEl().hasAttribute('role')).toBe(false);
    expect(initialsEl().hasAttribute('aria-label')).toBe(false);

    host.src.set('/foto.png');
    await fixture.whenStable();
    expect(imageEl().getAttribute('alt')).toBe('');
  });

  it('size troca a classe e mantém a classe do consumidor', async () => {
    host.size.set('lg');
    await fixture.whenStable();

    expect(el.classList).toContain('kw-avatar--lg');
    expect(el.classList).not.toContain('kw-avatar--md');
    expect(el.classList).toContain('extra');
    expect(el.classList).toContain('kw-avatar');
  });
});
