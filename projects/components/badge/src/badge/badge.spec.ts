import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Badge, BadgePosition, BadgeSize } from './badge';

@Component({
  imports: [Badge],
  template: `
    <button [ngsBadge]="content()" [ngsBadgeDot]="dot()" [ngsBadgeDescription]="description()" [ngsBadgeSize]="size()" [ngsBadgePosition]="position()"
      [ngsBadgeOverlap]="overlap()" [ngsBadgeHidden]="hidden()">Mail</button>
  `,
})
class BadgeHost {
  readonly content = signal<number | null>(8);
  readonly dot = signal(false);
  readonly description = signal('');
  readonly size = signal<BadgeSize>('medium');
  readonly position = signal<BadgePosition>('above after');
  readonly overlap = signal(true);
  readonly hidden = signal(false);
}

describe('Badge', () => {
  it('switches between zero, no badge, a notification dot and a single count', async () => {
    const fixture = TestBed.createComponent(BadgeHost);
    fixture.autoDetectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const badge = () => host.querySelector<HTMLElement>('ngs-badge-content');
    const model = fixture.componentInstance;
    model.content.set(0);
    await fixture.whenStable();
    expect(badge()?.textContent).toBe('0');
    model.content.set(null);
    await fixture.whenStable();
    expect(badge()).toBeNull();
    model.dot.set(true);
    model.description.set('Unread messages');
    await fixture.whenStable();
    expect(badge()?.textContent).toBe('');
    expect(badge()?.getAttribute('aria-label')).toBe('Unread messages');
    expect(badge()?.offsetHeight).toBeGreaterThan(0);
    expect(badge()?.offsetWidth).toBe(badge()?.offsetHeight);
    model.content.set(7);
    model.dot.set(false);
    model.description.set('');
    await fixture.whenStable();
    expect(host.querySelectorAll('ngs-badge-content')).toHaveLength(1);
    expect(badge()?.textContent).toBe('7');
    expect(badge()?.hasAttribute('aria-label')).toBe(false);
  });

  it('keeps the count visible at each themed size and follows the host corner', async () => {
    const fixture = TestBed.createComponent(BadgeHost);
    fixture.autoDetectChanges();
    const host: HTMLElement = fixture.nativeElement;
    host.style.setProperty('--ngs-badge-small-size', '17px');
    host.style.setProperty('--ngs-badge-small-font-size', '12px');
    host.style.setProperty('--ngs-badge-size', '22px');
    host.style.setProperty('--ngs-badge-large-size', '29px');
    host.style.setProperty('--ngs-badge-inline-inset', '0px');
    host.style.setProperty('--ngs-badge-block-inset', '0px');
    host.style.setProperty('--ngs-badge-overlap-offset', '0px');
    host.style.setProperty('--ngs-badge-separated-offset', '12px');
    await fixture.whenStable();
    const badge = host.querySelector<HTMLElement>('ngs-badge-content')!;
    badge.style.transition = 'none';
    const instance = fixture.componentInstance;
    for (const [size, pixels] of [['small', 17], ['medium', 22], ['large', 29]] as const) {
      instance.size.set(size);
      await fixture.whenStable();
      expect(badge.offsetHeight).toBe(pixels);
      expect(badge.textContent).toBe('8');
      expect(parseFloat(getComputedStyle(badge).fontSize)).toBeGreaterThan(0);
    }
    const button = host.querySelector('button')!;
    const bounds = button.getBoundingClientRect();
    expect(badge.getBoundingClientRect().right).toBe(bounds.right - button.clientLeft);
    instance.position.set('below before');
    instance.overlap.set(false);
    await fixture.whenStable();
    expect(badge.getBoundingClientRect().left).toBe(bounds.left + button.clientLeft - 12);
    button.dir = 'rtl';
    expect(badge.getBoundingClientRect().right).toBe(bounds.right - button.clientLeft + 12);
    instance.hidden.set(true);
    await fixture.whenStable();
    expect(badge.offsetHeight).toBe(0);
  });
});
