import '@angular/compiler';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { RadioButton, RadioGroup } from '@ngstarter-ui/components/radio';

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
  it('paints the dot on the ring itself when selection changes at fractional zoom', () => {
    const fixture = TestBed.createComponent(RadioGroupHost);
    const host: HTMLElement = fixture.nativeElement;
    host.style.zoom = '1.25';
    host.style.setProperty('--ngs-radio-dot-color', 'currentColor');
    fixture.detectChanges();
    const [first, second] = host.querySelectorAll('ngs-radio-button');
    const dot = (radio: Element) =>
      getComputedStyle(radio.querySelector('.ngs-radio-button-outer-circle')!).backgroundImage;
    expect(dot(first)).toContain('radial-gradient');
    expect(dot(second)).toBe('none');
    second.querySelector('input')!.click();
    fixture.detectChanges();
    expect(dot(first)).toBe('none');
    expect(dot(second)).toContain('radial-gradient');
  });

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
