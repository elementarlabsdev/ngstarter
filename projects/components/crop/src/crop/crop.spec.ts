import { TestBed } from '@angular/core/testing';
import { Crop } from './crop';

describe('Crop', () => {
  for (const shape of ['circle', 'rectangle']) {
    it('keeps the ' + shape + ' inside the frame on keyboard and container resize', async () => {
      const fixture = TestBed.createComponent(Crop);
      const host: HTMLElement = fixture.nativeElement;
      host.style.width = '420px';
      host.style.height = '240px';
      fixture.componentRef.setInput('shape', shape);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      const handles = host.querySelectorAll('button');
      expect(handles.length).toBe(shape === 'circle' ? 5 : 9);
      const corner = host.querySelector('.bottom-right')!;
      for (let i = 0; i < 10; ++i) {
        corner.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true }));
      }
      const crop = fixture.componentInstance;
      expect(crop.selection().bottom).toBe(shape === 'circle' ? 0 : 20);
      if (shape === 'circle') {
        const { left, right, top } = crop.selection();
        expect(420 - left - right).toBeCloseTo(240 - top);
      }
      host.style.width = '80px';
      await expect.poll(() => crop.selection().left + crop.selection().right).toBe(0);
      const { top, bottom } = crop.selection();
      expect(240 - top - bottom).toBeCloseTo(shape === 'circle' ? 80 : 200);
    });
  }
});
