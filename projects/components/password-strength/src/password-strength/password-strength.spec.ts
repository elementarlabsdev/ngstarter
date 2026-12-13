import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { PasswordStrength } from './password-strength';

describe('Password strength display', () => {
  it('keeps the meter and filled segments in sync when editing and clearing a password', () => {
    const fixture = TestBed.createComponent(PasswordStrength);
    fixture.componentRef.setInput('enableLowerCaseLetterRule', false);
    for (const [password, filled] of [
      ['StudioNorth1', 3],
      ['StudioNorth1!', 4],
      ['', 0],
    ] as const) {
      fixture.componentRef.setInput('password', password);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('.filled')).toHaveLength(filled);
      expect(
        fixture.nativeElement.querySelector('[role="meter"]').getAttribute('aria-valuenow'),
      ).toBe(String(filled * 25));
    }
    fixture.componentRef.setInput('segments', 1);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngs-progress-bar')).toBeTruthy();
  });
});
