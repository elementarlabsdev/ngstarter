import '@angular/compiler';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Input } from '@ngstarter-ui/components/input';
import { describe, expect, it } from 'vitest';
import { Label } from '../label/label';
import { FormField } from './form-field';

@Component({
  imports: [FormField, Input, Label],
  template: `
    <ngs-form-field>
      <ngs-label>Project</ngs-label>
      <input ngsInput placeholder="Project name" required>
    </ngs-form-field>
    <ngs-form-field>
      <ngs-label>Notes</ngs-label>
      <textarea ngsInput placeholder="Add notes"></textarea>
    </ngs-form-field>
  `,
  styles: [`:host {
    --ngs-field-container-height: 44px;
    --ngs-field-input-height: 24px;
    --ngs-field-label-gap: 8px;
  }`],
})
class FieldHost {}

describe('FormField labels', () => {
  for (const selector of ['input', 'textarea']) {
    it(`keeps the label above an empty, focused, filled and blurred ${selector}`, () => {
      const fixture = TestBed.createComponent(FieldHost);
      fixture.detectChanges();
      const control = fixture.nativeElement.querySelector(selector) as HTMLInputElement | HTMLTextAreaElement;
      const container = control.closest('.ngs-form-field-container')!;
      const label = container.querySelector('label')!;
      expect(label.control).toBe(control);
      expect(getComputedStyle(control, '::placeholder').opacity).toBe('1');
      const gap = () => container.getBoundingClientRect().top - label.getBoundingClientRect().bottom;
      expect(gap()).toBeCloseTo(8, 0);
      control.focus();
      fixture.detectChanges();
      expect(gap()).toBeCloseTo(8, 0);
      control.value = 'Website';
      control.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(gap()).toBeCloseTo(8, 0);
      control.blur();
      fixture.detectChanges();
      expect(gap()).toBeCloseTo(8, 0);
    });
  }
});
