import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwCard } from './card';

@Component({
  selector: 'kw-test-card-host',
  imports: [KwCard],
  template: `
    <kw-card id="element">
      <h3>Título</h3>
      <p>Conteúdo</p>
    </kw-card>
    <section kw-card id="section" aria-labelledby="titulo">
      <h3 id="titulo">Seção</h3>
    </section>
    <article kw-card id="classes" class="app-card" [class.app-highlight]="highlight()">
      Texto
    </article>
  `,
})
class CardHost {
  readonly highlight = signal(false);
}

describe('KwCard', () => {
  let fixture: ComponentFixture<CardHost>;
  let host: CardHost;
  let root: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(CardHost);
    host = fixture.componentInstance;
    await fixture.whenStable();
    root = fixture.nativeElement;
  });

  it('recebe a classe kw-card e projeta o conteúdo', () => {
    const card = root.querySelector<HTMLElement>('#element')!;

    expect(card.classList.contains('kw-card')).toBe(true);
    expect(card.querySelector('h3')?.textContent).toBe('Título');
    expect(card.querySelector('p')?.textContent).toBe('Conteúdo');
  });

  it('mantém o section e o aria-labelledby do consumidor', () => {
    const card = root.querySelector<HTMLElement>('#section')!;

    expect(card.tagName).toBe('SECTION');
    expect(card.classList.contains('kw-card')).toBe(true);
    expect(card.getAttribute('aria-labelledby')).toBe('titulo');
  });

  it('mescla a classe estática e a dinâmica do consumidor com kw-card', async () => {
    const card = root.querySelector<HTMLElement>('#classes')!;

    host.highlight.set(true);
    await fixture.whenStable();

    expect(card.classList.contains('kw-card')).toBe(true);
    expect(card.classList.contains('app-card')).toBe(true);
    expect(card.classList.contains('app-highlight')).toBe(true);

    host.highlight.set(false);
    await fixture.whenStable();

    expect(card.classList.contains('kw-card')).toBe(true);
    expect(card.classList.contains('app-highlight')).toBe(false);
  });
});
