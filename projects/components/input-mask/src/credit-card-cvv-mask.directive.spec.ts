import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { CreditCardCvvMaskDirective } from './credit-card-cvv-mask.directive';
import { CreditCardNumberMaskDirective } from './credit-card-number-mask.directive';

@Component({
  imports: [CreditCardCvvMaskDirective, CreditCardNumberMaskDirective],
  template: `
    <input ngsCreditCardCvvMask type="password">
    <input ngsCreditCardNumberMask type="password">
    <input ngsCreditCardCvvMask>
  `,
})
class CardInputs {}

describe('Credit card mask input types', () => {
  it('respects the requested password type and keeps the numeric keyboard', () => {
    const fixture = TestBed.createComponent(CardInputs);
    fixture.detectChanges();
    const inputs: NodeListOf<HTMLInputElement> = fixture.nativeElement.querySelectorAll('input');
    expect(Array.from(inputs, input => input.type)).toEqual(['password', 'password', 'tel']);
    expect(inputs[0].inputMode).toBe('numeric');
    expect(inputs[0].autocomplete).toBe('cc-csc');
    inputs[0].value = '0X1234';
    inputs[0].dispatchEvent(new Event('input'));
    expect(inputs[0].value).toBe('0123');
  });
});
