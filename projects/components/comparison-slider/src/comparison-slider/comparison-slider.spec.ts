import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ComparisonSlider } from './comparison-slider';

describe('ComparisonSlider', () => {
  it('keeps the grip and its focus ring inside the image at both keyboard limits', () => {
    const fixture = TestBed.createComponent(ComparisonSlider);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    host.style.width = '180px';
    host.style.height = '96px';
    host.style.setProperty('--ngs-comparison-grip-size', '35px');
    host.style.setProperty('--ngs-comparison-grip-focus-gap', '3px');
    const slider = host.querySelector<HTMLElement>('[role="slider"]')!;
    const grip = host.querySelector<HTMLElement>('.handle-grip')!;
    slider.focus();
    for (const [key, value] of [['Home', '0'], ['End', '100']]) {
      slider.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      fixture.detectChanges();
      const image = host.getBoundingClientRect();
      const rect = grip.getBoundingClientRect();
      expect(slider.getAttribute('aria-valuenow')).toBe(value);
      expect(rect.width).toBe(35);
      expect(rect.left - image.left).toBeGreaterThanOrEqual(5);
      expect(image.right - rect.right).toBeGreaterThanOrEqual(5);
    }
  });
});
