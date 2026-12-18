import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { PassToggleVisibility } from './pass-toggle-visibility';

describe('PassToggleVisibility', () => {
  it('honors initial visibility and keeps the requested tab order when toggled', () => {
    const fixture = TestBed.createComponent(PassToggleVisibility);
    fixture.componentRef.setInput('visible', true);
    fixture.componentRef.setInput('tabindex', '-1');
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(button.tabIndex).toBe(-1);
    expect(fixture.componentInstance.type).toBe('text');
    expect(button.getAttribute('aria-label')).toBe('Hide password');
    button.click();
    fixture.detectChanges();
    expect(button.tabIndex).toBe(-1);
    expect(fixture.componentInstance.type).toBe('password');
    expect(button.getAttribute('aria-label')).toBe('Show password');
    fixture.componentRef.setInput('tabindex', '');
    fixture.detectChanges();
    expect(button.tabIndex).toBe(0);
  });
});
