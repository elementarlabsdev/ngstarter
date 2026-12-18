import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Kbd } from '../kbd/kbd';
import { KbdGroup } from './kbd-group';

@Component({
  imports: [Kbd, KbdGroup],
  template: `
    <ngs-kbd-group>
      <ngs-kbd>Control</ngs-kbd>
      <ngs-kbd>Alt</ngs-kbd>
      <ngs-kbd>Shift</ngs-kbd>
      <ngs-kbd>Backspace</ngs-kbd>
    </ngs-kbd-group>
  `
})
class ShortcutHost {}

describe('KbdGroup', () => {
  it('wraps whole keys on narrow surfaces and returns to a single line when resized', () => {
    const fixture = TestBed.createComponent(ShortcutHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const group = host.querySelector<HTMLElement>('ngs-kbd-group')!;
    const keys = group.querySelectorAll<HTMLElement>('ngs-kbd');

    group.style.width = '150px';
    expect(keys[3].getBoundingClientRect().top).toBeGreaterThan(keys[0].getBoundingClientRect().top);
    expect(group.scrollWidth).toBeLessThanOrEqual(group.clientWidth);
    for (const key of Array.from(keys)) {
      expect(key.scrollWidth).toBeLessThanOrEqual(key.clientWidth);
    }

    group.style.width = '500px';
    expect(keys[3].getBoundingClientRect().top).toBe(keys[0].getBoundingClientRect().top);
  });
});
