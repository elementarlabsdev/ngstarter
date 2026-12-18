import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ImageResizerImageDirective } from '../image-resizer-image.directive';
import { ImageResizer } from './image-resizer';

@Component({
  imports: [ImageResizer, ImageResizerImageDirective],
  template: `
    <ngs-image-resizer imageMaxWidth="500">
      <img ngsImageResizerImage width="240" height="100" alt="Example" />
    </ngs-image-resizer>
  `,
})
class ResizeHost {}

describe('ImageResizer', () => {
  it('clamps the initial display if the image is wider than the configured maximum', async () => {
    const fixture = TestBed.createComponent(ResizeHost);
    const host: HTMLElement = fixture.nativeElement;
    host.style.display = 'block';
    host.style.width = '720px';
    fixture.autoDetectChanges();
    const image = host.querySelector('img')!;
    image.width = 700;
    await expect.poll(() => image.width).toBe(500);
  });

  for (const dir of ['ltr', 'rtl']) {
    it('resizes toward the inline end in ' + dir + ' and respects both limits', async () => {
      const fixture = TestBed.createComponent(ResizeHost);
      const host: HTMLElement = fixture.nativeElement;
      host.dir = dir;
      host.style.display = 'block';
      host.style.width = '320px';
      fixture.autoDetectChanges();
      const image = host.querySelector('img')!;
      const end = host.querySelector('.handler-end')!;
      const press = (key: string) => end.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey: true }));
      await expect.poll(() => end.getAttribute('aria-valuemax')).toBe('320');
      press('Home');
      expect(image.width).toBe(100);
      press(dir === 'ltr' ? 'ArrowRight' : 'ArrowLeft');
      expect(image.width).toBe(110);
      press('End');
      expect(image.width).toBe(320);
      host.style.width = '200px';
      await expect.poll(() => end.getAttribute('aria-valuenow')).toBe('200');
    });
  }
});
