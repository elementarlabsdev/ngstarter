import { TestBed } from '@angular/core/testing';
import { IMAGE_VIEWER_PICTURE_DATA, IMAGE_VIEWER_PICTURE_REF } from '../types';
import { ImageViewer } from './image-viewer';

describe('ImageViewer', () => {
  it('replaces the spinner with an error without leaving empty metadata or enabling zoom', () => {
    let closed = false;
    TestBed.configureTestingModule({
      providers: [
        { provide: IMAGE_VIEWER_PICTURE_DATA, useValue: { sourceUrl: '' } },
        { provide: IMAGE_VIEWER_PICTURE_REF, useValue: { close: () => closed = true } },
      ],
    });
    const fixture = TestBed.createComponent(ImageViewer);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('.title, aside')).toBeNull();
    expect(host.querySelector('.spinner')).toBeTruthy();
    host.querySelector('img')!.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(host.querySelector('.spinner')).toBeNull();
    expect(host.querySelector('[role=status]')?.textContent).toContain('Image unavailable');
    expect(host.querySelector<HTMLButtonElement>('.zoom')!.disabled).toBe(true);
    host.querySelector<HTMLButtonElement>('.close')!.click();
    expect(closed).toBe(true);
  });
});
