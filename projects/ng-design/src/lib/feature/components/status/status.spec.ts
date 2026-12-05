import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KwStatus } from './status';
import { KwStatusColor } from './types/status.types';

@Component({
  selector: 'kw-test-status-host',
  imports: [KwStatus],
  template: `
    <kw-status id="bare">Sem color</kw-status>
    <kw-status class="extra" [color]="color()">Ativo</kw-status>
  `,
})
class StatusHost {
  readonly color = signal<KwStatusColor>('neutral');
}

describe('KwStatus', () => {
  let fixture: ComponentFixture<StatusHost>;
  let host: StatusHost;
  let el: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(StatusHost);
    host = fixture.componentInstance;
    el = fixture.nativeElement.querySelector('kw-status.extra');
    await fixture.whenStable();
  });

  it('sem color usa kw-status e kw-status--neutral', () => {
    const bare = fixture.nativeElement.querySelector('#bare') as HTMLElement;
    expect(bare.classList).toContain('kw-status');
    expect(bare.classList).toContain('kw-status--neutral');
  });

  it('trocar color troca a classe', async () => {
    host.color.set('success');
    await fixture.whenStable();

    expect(el.classList).toContain('kw-status--success');
    expect(el.classList).not.toContain('kw-status--neutral');
  });

  it('o ponto é aria-hidden e vem antes do texto projetado', () => {
    const dot = el.querySelector('.kw-status__dot');
    expect(dot?.getAttribute('aria-hidden')).toBe('true');
    expect(el.firstChild).toBe(dot);
    expect(dot?.nextSibling?.textContent).toContain('Ativo');
  });

  it('não tem role nem aria-live', () => {
    expect(el.hasAttribute('role')).toBe(false);
    expect(el.hasAttribute('aria-live')).toBe(false);
  });

  it('mantém a classe do consumidor', () => {
    expect(el.classList).toContain('extra');
  });
});
