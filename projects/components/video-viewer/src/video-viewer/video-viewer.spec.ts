import { TestBed } from '@angular/core/testing';
import { VIDEO_VIEWER_DATA, VIDEO_VIEWER_REF } from '../types';
import { VideoViewer } from './video-viewer';

describe('VideoViewer sizing', () => {
  for (const orientation of [undefined, 'landscape', 'portrait', 'square'] as const) {
    it('keeps the player inside the viewer with ' + (orientation ?? 'automatic') + ' orientation', async () => {
      await TestBed.configureTestingModule({
        imports: [VideoViewer],
        providers: [
          { provide: VIDEO_VIEWER_DATA, useValue: { sourceUrl: '', orientation, autoPlay: false } },
          { provide: VIDEO_VIEWER_REF, useValue: { close() {} } },
        ],
      }).compileComponents();
      const fixture = TestBed.createComponent(VideoViewer);
      fixture.detectChanges();
      const host: HTMLElement = fixture.nativeElement;
      const container = host.querySelector<HTMLElement>('.video-container')!;
      const player = container.querySelector<HTMLElement>('ngs-video-player')!;
      expect(host.querySelector('.title, aside')).toBeNull();
      expect(player.offsetWidth).toBeGreaterThan(0);
      expect(player.offsetHeight).toBeGreaterThan(0);
      expect(player.offsetWidth).toBeLessThanOrEqual(container.clientWidth);
      expect(player.offsetHeight).toBeLessThanOrEqual(container.clientHeight);
      if (orientation) {
        const { width, height } = player.getBoundingClientRect();
        const ratios = { landscape: 16 / 9, portrait: 9 / 16, square: 1 };
        expect(width / height).toBeCloseTo(ratios[orientation], 2);
      } else {
        expect(player.offsetWidth).toBe(container.clientWidth);
        expect(player.offsetHeight).toBe(container.clientHeight);
      }
    });
  }
});
