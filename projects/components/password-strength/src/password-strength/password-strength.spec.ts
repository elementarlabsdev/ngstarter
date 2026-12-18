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

  it('labels the four visual levels and clears the score when rejected', () => {
    const fixture = TestBed.createComponent(PasswordStrength);
    fixture.componentRef.setInput('showLabel', true);
    fixture.componentRef.setInput('enableLowerCaseLetterRule', false);
    for (const [password, label, count] of [
      ['', 'Enter a password', 0],
      ['A', 'Weak', 1],
      ['A1', 'Fair', 2],
      ['StudioNorth1', 'Good', 3],
      ['StudioNorth1!', 'Strong', 4],
    ] as const) {
      fixture.componentRef.setInput('password', password);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[role="status"]').textContent.trim()).toBe(label);
      expect(fixture.nativeElement.querySelectorAll('.filled')).toHaveLength(count);
    }
    fixture.componentRef.setInput('externalError', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="status"]').textContent).toContain('Choose a different password');
    expect(fixture.nativeElement.querySelectorAll('.filled')).toHaveLength(0);
  });
});
