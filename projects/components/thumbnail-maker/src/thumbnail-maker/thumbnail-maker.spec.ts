import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ThumbnailMaker } from './thumbnail-maker';

describe('ThumbnailMaker preview', () => {
  it('fits a narrow panel without changing the exported crop size', async () => {
    const fixture = TestBed.createComponent(ThumbnailMaker);
    const host: HTMLElement = fixture.nativeElement;
    const source = document.createElement('canvas');
    source.width = 800;
    source.height = 400;
    host.style.width = '240px';
    fixture.componentRef.setInput('src', source.toDataURL());
    fixture.detectChanges();
    const image = host.querySelector('img')!;
    await image.decode();
    await fixture.whenStable();
    fixture.detectChanges();
    const preview = host.querySelector<HTMLElement>('.content')!;
    expect(preview.clientWidth).toBe(240);
    // ResizeObserver and Angular rendering may occur on separate frames.
    await expect.poll(() => {
      fixture.detectChanges();
      return image.getBoundingClientRect().height;
    }).toBeCloseTo(240, 0);
    expect(host.querySelector('.controls')!.getBoundingClientRect().width).toBeLessThanOrEqual(240);
    const canvas = fixture.componentInstance.api.getCanvas();
    expect([canvas.width, canvas.height]).toEqual([300, 300]);
  });
});
