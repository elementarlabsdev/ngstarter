import '@angular/compiler';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Input } from '@ngstarter-ui/components/input';
import { describe, expect, it } from 'vitest';
import { Error as FieldError } from '../error/error';
import { TextPrefix, TextSuffix } from '../prefix-suffix/prefix-suffix';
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

@Component({
  imports: [FormField, Input, TextPrefix, TextSuffix, FieldError],
  template: `
    <ngs-form-field>
      <span ngsTextPrefix>https://</span>
      <input ngsInput value="1234" [errorStateMatcher]="invalid">
      <span ngsTextSuffix>.long-example.company</span>
      <ngs-error>InvalidBusinessRegistrationNumberProvided</ngs-error>
    </ngs-form-field>
  `,
  styles: [`ngs-form-field {
    width: 182px;
    --ngs-field-container-height: 44px;
    --ngs-field-input-height: 24px;
    --ngs-field-font-size: 14px;
  }`],
})
class NarrowFieldHost {
  readonly invalid = { isErrorState: () => true };
}

describe('FormField in narrow columns', () => {
  it('preserves space for the value between long text affixes and wraps validation messages', async () => {
    const fixture = TestBed.createComponent(NarrowFieldHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const field: HTMLElement = fixture.nativeElement.querySelector('ngs-form-field');
    const input = field.querySelector('input')!;
    const error = field.querySelector<HTMLElement>('ngs-error')!;
    expect(input.clientWidth).toBeGreaterThanOrEqual(32);
    expect(error.scrollWidth).toBeLessThanOrEqual(error.clientWidth);
    expect(field.scrollWidth).toBeLessThanOrEqual(field.clientWidth);
  });
});
