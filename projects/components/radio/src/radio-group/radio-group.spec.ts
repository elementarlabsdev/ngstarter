import '@angular/compiler';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { RadioButton } from '../radio-button/radio-button';
import { RadioGroup } from './radio-group';

@Component({
  selector: 'test-independent-radio-groups',
  imports: [RadioButton, RadioGroup],
  template: `
    @for (group of [1, 2]; track group) {
      <ngs-radio-group value="one">
        <ngs-radio-button value="one" required labelPosition="before">First</ngs-radio-button>
        <ngs-radio-button value="two">Second</ngs-radio-button>
      </ngs-radio-group>
    }
    <ngs-radio-group name="billing">
      <ngs-radio-button value="monthly">Monthly</ngs-radio-button>
    </ngs-radio-group>
  `,
})
class RadioGroupHost {}

describe('RadioGroup native controls', () => {
  it('isolates unnamed groups and preserves explicit names', async () => {
    const fixture = TestBed.createComponent(RadioGroupHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const [first, second, other, , named] = host.querySelectorAll('input');
    expect(first.name).toBeTruthy();
    expect(first.name).toBe(second.name);
    expect(first.name).not.toBe(other.name);
    expect(named.name).toBe('billing');
    expect(first.required).toBe(true);
    expect(first.closest('.ngs-radio-button-label-before')).not.toBeNull();
    second.click();
    fixture.detectChanges();
    expect(second.checked).toBe(true);
    expect(other.checked).toBe(true);
  });
});
