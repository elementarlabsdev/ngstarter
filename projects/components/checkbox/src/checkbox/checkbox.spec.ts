import '@angular/compiler';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Checkbox } from './checkbox';
import { CheckboxDescription } from '../checkbox-description';

@Component({
  selector: 'test-checkbox-description',
  imports: [Checkbox, CheckboxDescription],
  template: `
    <ngs-checkbox>Alerts<span ngsCheckboxDescription>By email</span></ngs-checkbox>
    <ngs-checkbox>Alerts<span ngsCheckboxDecription>By SMS</span></ngs-checkbox>
  `,
})
class DescriptionHost {}

describe('Checkbox interaction states', () => {
  it('keeps current and legacy descriptions separate from the label', () => {
    const fixture = TestBed.createComponent(DescriptionHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(Array.from(host.querySelectorAll('.description'), e => e.textContent)).toEqual(['By email', 'By SMS']);
  });

  for (const checked of [false, true]) {
    for (const mixed of [false, true]) {
      it(`preserves checked=${checked}, mixed=${mixed} when focusable but disabled`, async () => {
        const fixture = TestBed.createComponent(Checkbox);
        fixture.componentRef.setInput('checked', checked);
        fixture.componentRef.setInput('indeterminate', mixed);
        fixture.componentRef.setInput('disabled', true);
        fixture.componentRef.setInput('disabledInteractive', true);
        fixture.detectChanges();
        await fixture.whenStable();
        const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
        input.focus();
        input.click();
        expect(document.activeElement).toBe(input);
        expect(input.checked).toBe(checked);
        expect(input.indeterminate).toBe(mixed);
        expect(fixture.componentInstance.checked()).toBe(checked);
      });
    }
  }
});
