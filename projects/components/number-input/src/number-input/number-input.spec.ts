import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach } from 'vitest';
import { FormField } from '../../../form-field/src/form-field/form-field';
import { NumberInput } from './number-input';

@Component({
  standalone: true,
  imports: [FormField, NumberInput],
  template: `
    <ngs-form-field>
      <ngs-number-input placeholder="Enter seats" [invalid]="invalid()" [touched]="touched()" />
    </ngs-form-field>
    <button id="outside-button">Outside</button>
  `,
})
class TestComponent {
  readonly invalid = signal(false);
  readonly touched = signal(false);
}

function dispatchFocusEvent(
  target: Element,
  type: 'focusin' | 'focusout',
  relatedTarget: Element | null = null,
): void {
  const event = new FocusEvent(type, { bubbles: true });
  Object.defineProperty(event, 'relatedTarget', {
    configurable: true,
    value: relatedTarget,
  });

  target.dispatchEvent(event);
}

describe('NumberInput', () => {
  let fixture: ComponentFixture<TestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();
  });

  it('passes the placeholder to the native number field', () => {
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('input')?.placeholder).toBe('Enter seats');
  });

  it('reflects direct validation inputs without an NgControl', () => {
    const field = fixture.nativeElement.querySelector('ngs-form-field') as HTMLElement;
    const host = fixture.componentInstance;
    host.invalid.set(true);
    fixture.detectChanges();
    expect(field.classList.contains('ngs-form-field-invalid')).toBe(false);
    host.touched.set(true);
    fixture.detectChanges();
    expect(field.classList.contains('ngs-form-field-invalid')).toBe(true);
    host.invalid.set(false);
    fixture.detectChanges();
    expect(field.classList.contains('ngs-form-field-invalid')).toBe(false);
  });

  it('should clear form field focus after leaving a step control', () => {
    const host = fixture.nativeElement as HTMLElement;
    const formField = host.querySelector('ngs-form-field') as HTMLElement;
    const input = host.querySelector('input') as HTMLInputElement;
    const increaseControl = host.querySelector('.control-increase') as HTMLButtonElement;
    const outsideButton = host.querySelector('#outside-button') as HTMLButtonElement;

    dispatchFocusEvent(input, 'focusin');
    fixture.detectChanges();
    expect(formField.classList.contains('ngs-form-field-focused')).toBe(true);

    dispatchFocusEvent(input, 'focusout', increaseControl);
    dispatchFocusEvent(increaseControl, 'focusin', input);
    fixture.detectChanges();
    expect(formField.classList.contains('ngs-form-field-focused')).toBe(true);

    dispatchFocusEvent(increaseControl, 'focusout', outsideButton);
    fixture.detectChanges();
    expect(formField.classList.contains('ngs-form-field-focused')).toBe(false);
  });
});
