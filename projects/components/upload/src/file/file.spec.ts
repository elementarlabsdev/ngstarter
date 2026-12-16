import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { File } from './file';

describe('File state transitions', () => {
  it('shows progress from zero and clears stale progress when the transfer ends', () => {
    const fixture = TestBed.createComponent(File);
    const host: HTMLElement = fixture.nativeElement;
    const set = (key: string, value: unknown) => {
      fixture.componentRef.setInput(key, value);
      fixture.detectChanges();
    };
    set('name', 'Brief.pdf');
    const bar = () => host.querySelector('[role="progressbar"]');
    expect(bar()?.getAttribute('aria-valuenow')).toBe('0');
    set('progress', 56);
    expect(host.textContent).toContain('56%');
    set('progress', 120);
    expect(bar()?.getAttribute('aria-valuenow')).toBe('100');
    set('state', 'uploaded');
    expect(bar()).toBeNull();
    expect(host.textContent).not.toContain('%');
    expect(host.classList.contains('is-uploaded')).toBe(true);
    set('state', 'error');
    expect(host.querySelector('.error')).toBeTruthy();
    expect(host.classList.contains('is-uploaded')).toBe(false);
    set('errorMessage', 'Too large');
    set('state', 'rejected');
    expect(host.textContent).toContain('Too large');
    set('state', 'uploading');
    expect(host.querySelector('.error')).toBeNull();
  });
});
