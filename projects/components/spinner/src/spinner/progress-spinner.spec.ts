import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ProgressSpinner } from './progress-spinner';

describe('ProgressSpinner', () => {
  for (const mode of ['determinate', 'indeterminate']) {
    it(`fits the track and indicator inside a compact ${mode} spinner`, () => {
      const fixture = TestBed.createComponent(ProgressSpinner);
      fixture.componentRef.setInput('mode', mode);
      fixture.componentRef.setInput('diameter', 10);
      fixture.componentRef.setInput('value', 58);
      fixture.detectChanges();
      const host: HTMLElement = fixture.nativeElement;
      const circles = host.querySelectorAll('circle');
      expect(circles.length).toBeGreaterThan(1);
      for (const circle of circles) {
        expect(circle.r.baseVal.value).toBe(4.5);
        expect(circle.ownerSVGElement?.viewBox.baseVal.width).toBe(10);
      }
      fixture.componentRef.setInput('strokeWidth', 4);
      fixture.detectChanges();
      for (const circle of circles) {
        expect(circle.r.baseVal.value).toBe(3);
        expect(circle.style.strokeWidth).toBe('40%');
      }
    });
  }
});
