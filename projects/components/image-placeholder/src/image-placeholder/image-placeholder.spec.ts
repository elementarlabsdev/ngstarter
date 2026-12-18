import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ImagePlaceholder } from './image-placeholder';

@Component({
  imports: [ImagePlaceholder],
  template: '<ngs-image-placeholder>@if (showInitials()) { OC }</ngs-image-placeholder>',
})
class PlaceholderHost {
  readonly showInitials = signal(false);
}

describe('ImagePlaceholder', () => {
  it('shows only one fallback and replaces it with projected content in a small thumbnail', () => {
    const fixture = TestBed.createComponent(PlaceholderHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement.querySelector('ngs-image-placeholder');
    host.style.width = '28px';
    host.style.height = '20px';
    const graphics = Array.from(host.querySelectorAll(':scope > svg'));

    for (const initials of [false, true, false]) {
      fixture.componentInstance.showInitials.set(initials);
      fixture.detectChanges();
      expect(graphics.filter(svg => svg.getBoundingClientRect().width > 0)).toHaveLength(initials ? 0 : 1);
      expect(host.innerText.trim()).toBe(initials ? 'OC' : '');
      expect(host.scrollWidth).toBeLessThanOrEqual(host.clientWidth);
      expect(host.scrollHeight).toBeLessThanOrEqual(host.clientHeight);
    }
  });
});
