import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { SignaturePad } from './signature-pad';

describe('SignaturePad', () => {
  it('keeps the original drawing through a pen change and a resize until explicitly cleared', async () => {
    const fixture = TestBed.createComponent(SignaturePad);
    const pad = fixture.componentInstance;
    const host: HTMLElement = fixture.nativeElement;
    const saved = vi.fn();
    const cleared = vi.fn();
    pad.signatureSaved.subscribe(saved);
    pad.signatureCleared.subscribe(cleared);
    host.style.width = '320px';
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const canvas = pad.mainCanvasRef().nativeElement;
    await expect.poll(() => canvas.width).toBe(320);
    const bounds = canvas.getBoundingClientRect();
    canvas.dispatchEvent(new MouseEvent('mousedown', { clientX: bounds.left + 250, clientY: bounds.top + 80 }));
    document.dispatchEvent(new MouseEvent('mouseup', { clientX: bounds.left + 280, clientY: bounds.top + 115 }));
    expect(saved).toHaveBeenCalledTimes(1);

    const redraw = vi.spyOn(canvas.getContext('2d')!, 'drawImage');
    host.querySelectorAll<HTMLButtonElement>('ngs-color-switcher button')[1].click();
    fixture.detectChanges();
    expect(redraw).not.toHaveBeenCalled();
    host.style.width = '160px';
    await expect.poll(() => canvas.width).toBe(160);
    expect(redraw).toHaveBeenCalledWith(expect.any(HTMLCanvasElement), 0, 62.5, 160, 125);
    expect(saved).toHaveBeenCalledTimes(1);
    expect(cleared).not.toHaveBeenCalled();

    host.querySelector<HTMLButtonElement>('[aria-label="Clear signature"]')!.click();
    expect(cleared).toHaveBeenCalledTimes(1);
    redraw.mockRestore();
  });
});
