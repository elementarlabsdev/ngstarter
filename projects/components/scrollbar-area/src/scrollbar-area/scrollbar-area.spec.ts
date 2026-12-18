import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ScrollbarArea } from './scrollbar-area';

@Component({
  imports: [ScrollbarArea],
  template: '<ngs-scrollbar-area [absolute]="false" [autoHide]="false"><div></div></ngs-scrollbar-area>',
  styles: `
    ngs-scrollbar-area { height: 150px; width: 360px; }
    div { height: 2700px; width: 8000px; }
  `,
})
class ScrollbarHost {}

describe('ScrollbarArea handle travel', () => {
  for (const direction of ['ltr', 'rtl']) {
    it(`reaches both ends with minimum length handles in ${direction}`, async () => {
      const fixture = TestBed.createComponent(ScrollbarHost);
      const host: HTMLElement = fixture.nativeElement;
      host.dir = direction;
      fixture.detectChanges();
      const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => {
        fixture.detectChanges();
        resolve();
      }));
      await frame();
      await frame();
      const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;
      const viewport = find('.scrollable-content');
      const vertical = find('.scroll-thumb');
      const horizontal = find('.scroll-thumb-x');
      const drag = (thumb: HTMLElement, x: number, y: number) => {
        thumb.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        document.dispatchEvent(new MouseEvent('mousemove', { clientX: x, clientY: y }));
        document.dispatchEvent(new MouseEvent('mouseup'));
      };
      const sign = direction === 'rtl' ? -1 : 1;
      drag(vertical, 0, find('.scroll-track').clientHeight - vertical.offsetHeight);
      drag(horizontal, sign * (find('.scroll-track-x').clientWidth - horizontal.offsetWidth), 0);
      await frame();
      await frame();
      expect(viewport.scrollTop).toBe(viewport.scrollHeight - viewport.clientHeight);
      expect(viewport.scrollLeft * sign).toBe(viewport.scrollWidth - viewport.clientWidth);
      const end = horizontal.getBoundingClientRect();
      const track = find('.scroll-track-x').getBoundingClientRect();
      expect(end.left).toBeGreaterThanOrEqual(track.left);
      expect(end.right).toBeLessThanOrEqual(track.right);
      expect(end.bottom).toBeLessThanOrEqual(viewport.getBoundingClientRect().bottom);
      expect(vertical.getBoundingClientRect().bottom).toBeLessThanOrEqual(end.top);
    });
  }
});
