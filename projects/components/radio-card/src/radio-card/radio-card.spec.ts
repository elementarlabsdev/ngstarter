import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { RadioCardGroup } from '../radio-card-group/radio-card-group';
import { RadioCard } from './radio-card';

@Component({
  selector: 'test-radio-card-host',
  imports: [RadioCard, RadioCardGroup],
  template: `
    <ngs-radio-card-group [(value)]="value" [readonly]="locked()" [disabled]="disabled()">
      @for (option of options; track option) {
        <ngs-radio-card [value]="option" [disabled]="unavailable().includes(option)">{{ option }}</ngs-radio-card>
      }
    </ngs-radio-card-group>
  `,
})
class CardHost {
  readonly options = ['one', 'two'];
  readonly unavailable = signal<string[]>([]);
  readonly value = signal('two');
  readonly locked = signal(false);
  readonly disabled = signal(false);
}

describe('RadioCard selection', () => {
  it('keeps a single tab stop and synchronizes arrow navigation, focus and visual selection', async () => {
    const fixture = TestBed.createComponent(CardHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const [first, second] = host.querySelectorAll<HTMLElement>('ngs-radio-card');
    expect([first.tabIndex, second.tabIndex]).toEqual([-1, 0]);
    expect(first.querySelector('input')!.closest('[inert]')).not.toBeNull();
    second.focus();
    second.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe('one');
    expect(document.activeElement).toBe(first);
    expect([first.tabIndex, second.tabIndex]).toEqual([0, -1]);
    expect(first.querySelector('input')!.checked).toBe(true);
    expect(second.querySelector('input')!.checked).toBe(false);
    second.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    expect(fixture.componentInstance.value()).toBe('two');
  });

  it('keeps a disabled selection visible and skips unavailable choices in both directions', () => {
    const fixture = TestBed.createComponent(CardHost);
    const group = fixture.componentInstance;
    group.options.push('three');
    group.unavailable.set(['two']);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const [first, second, last] = host.querySelectorAll<HTMLElement>('ngs-radio-card');
    expect(second.getAttribute('aria-checked')).toBe('true');
    expect(second.getAttribute('aria-disabled')).toBe('true');
    expect([first.tabIndex, second.tabIndex, last.tabIndex]).toEqual([0, -1, -1]);
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(group.value()).toBe('three');
    expect(document.activeElement).toBe(last);
    second.click();
    second.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(group.value()).toBe('three');
    last.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    expect(group.value()).toBe('one');
    group.unavailable.set(group.options);
    fixture.detectChanges();
    expect(host.querySelector('[tabindex="0"][role="radio"]')).toBeNull();
  });

  it('does not select a locked card with pointer or keyboard', () => {
    const fixture = TestBed.createComponent(CardHost);
    for (const disabled of [false, true]) {
      fixture.componentInstance.disabled.set(disabled);
      fixture.componentInstance.locked.set(!disabled);
      fixture.detectChanges();
      const host: HTMLElement = fixture.nativeElement;
      const first = host.querySelector<HTMLElement>('ngs-radio-card')!;
      first.click();
      first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      expect(fixture.componentInstance.value()).toBe('two');
      expect(host.querySelectorAll('ngs-radio-card[tabindex="0"]')).toHaveLength(disabled ? 0 : 1);
    }
  });
});
