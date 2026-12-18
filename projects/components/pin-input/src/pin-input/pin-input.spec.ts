import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { describe, expect, it } from 'vitest';

import { PinInput } from './pin-input';

@Component({
  imports: [FormsModule, PinInput],
  template: '<ngs-pin-input [(ngModel)]="value" />',
})
class TemplateDrivenHost {
  readonly value = signal('');
}

@Component({
  imports: [ReactiveFormsModule, PinInput],
  template: '<ngs-pin-input [formControl]="code" />',
})
class ReactiveHost {
  readonly code = new FormControl('1234');
}

describe('PinInput forms initialization', () => {
  it('renders and stabilizes with the empty ngModel used by the docs examples', async () => {
    await TestBed.configureTestingModule({ imports: [TemplateDrivenHost] }).compileComponents();
    const fixture = TestBed.createComponent(TemplateDrivenHost);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('input')).toHaveLength(4);
  });

  it('renders an initial reactive form value', async () => {
    await TestBed.configureTestingModule({ imports: [ReactiveHost] }).compileComponents();
    const fixture = TestBed.createComponent(ReactiveHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const inputs = Array.from(fixture.nativeElement.querySelectorAll('input')) as HTMLInputElement[];
    expect(inputs.map(input => input.value).join('')).toBe('1234');
  });
});

describe('PinInput display states', () => {
  it('keeps leading zeros and letters when editing a masked string code', () => {
    const fixture = TestBed.createComponent(PinInput);
    fixture.componentRef.setInput('value', '');
    fixture.componentRef.setInput('masked', true);
    fixture.componentRef.setInput('acceptOnly', /^[A-Z0-9]$/);
    fixture.detectChanges();
    const inputs: NodeListOf<HTMLInputElement> = fixture.nativeElement.querySelectorAll('input');
    inputs.forEach((input, index) => {
      input.value = '01AB'[index];
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    });
    expect(fixture.componentInstance.value()).toBe('01AB');
  });

  it('masks a code without changing it and marks errors only after interaction', async () => {
    const fixture = TestBed.createComponent(PinInput);
    fixture.componentRef.setInput('value', '0123');
    fixture.componentRef.setInput('masked', true);
    fixture.componentRef.setInput('invalid', true);
    fixture.detectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelectorAll('input[type=password]')).toHaveLength(4);
    expect(host.querySelector('.ngs-form-field-invalid')).toBeNull();
    fixture.componentRef.setInput('touched', true);
    fixture.componentRef.setInput('masked', false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.querySelectorAll('.ngs-form-field-invalid')).toHaveLength(4);
    expect(Array.from(host.querySelectorAll('input'), el => el.value).join('')).toBe('0123');
  });
});

describe('PinInput paste', () => {
  it('keeps leading zeros, advances focus and respects locked fields', () => {
    const fixture = TestBed.createComponent(PinInput);
    fixture.componentRef.setInput('value', '');
    fixture.componentRef.setInput('masked', true);
    fixture.detectChanges();
    const inputs: NodeListOf<HTMLInputElement> = fixture.nativeElement.querySelectorAll('input');
    const paste = (index: number, text: string) => {
      const clipboardData = new DataTransfer();
      clipboardData.setData('text/plain', text);
      inputs[index].dispatchEvent(new ClipboardEvent('paste', { clipboardData, cancelable: true }));
      fixture.detectChanges();
    };
    paste(0, '01');
    expect(document.activeElement).toBe(inputs[2]);
    paste(2, '3x');
    expect(fixture.componentInstance.value()).toBe('01');
    paste(2, '2345');
    expect(fixture.componentInstance.value()).toBe('0123');
    expect(document.activeElement).toBe(inputs[3]);
    for (const state of ['readonly', 'disabled']) {
      fixture.componentRef.setInput(state, true);
      fixture.detectChanges();
      paste(0, '5678');
      expect(fixture.componentInstance.value()).toBe('0123');
      fixture.componentRef.setInput(state, false);
    }
  });
});
