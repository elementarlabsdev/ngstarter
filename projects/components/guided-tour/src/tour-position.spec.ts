import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { TourAnchorDirective } from './tour-anchor/tour-anchor.directive';
import { TourService } from './tour.service';

@Component({
  imports: [TourAnchorDirective],
  template: '<button ngsTourAnchor="edge" id="edge-anchor">Anchor</button>',
  styles: 'button { position: fixed; right: 0; top: 50%; }'
})
class EdgeAnchor {}

describe('Tour step placement', () => {
  it.each(['edge', '#edge-anchor'])('keeps controls accessible near the right edge for %s', async anchorId => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(EdgeAnchor);
    fixture.detectChanges();
    const tour = TestBed.inject(TourService);
    tour.start([{ anchorId, position: 'below-start', title: 'Status', content: 'Review the selected project.' }]);
    try {
      await vi.waitFor(() => {
        const panel = document.querySelector('ngs-tour-step');
        expect(panel?.textContent).toContain('1 of 1');
        expect(panel?.textContent).toContain('Finish');
        const buttons = panel!.querySelectorAll('button');
        expect(buttons).toHaveLength(2);
        for (const button of buttons) {
          const rect = button.getBoundingClientRect();
          expect(rect.width).toBeGreaterThan(0);
          expect(rect.left).toBeGreaterThanOrEqual(0);
          expect(rect.right).toBeLessThanOrEqual(window.innerWidth);
        }
      });
    } finally {
      await tour.end();
    }
  });
});
