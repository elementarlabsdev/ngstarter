import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { OverlayContainer } from '@angular/cdk/overlay';
import { describe, expect, it } from 'vitest';
import { DateFormatSelect } from './date-format-select';

describe('DateFormatSelect search', () => {
  it('filters custom labels and patterns, keeps the selection and resets on close', () => {
    const fixture = TestBed.createComponent(DateFormatSelect);
    fixture.componentRef.setInput('dateFormats', [
      { name: 'Short', value: 'dd/MM/yy' },
      { name: 'Long', value: 'MMMM d, yyyy' },
    ]);
    fixture.componentRef.setInput('value', 'dd/MM/yy');
    fixture.detectChanges();
    const select = fixture.componentInstance.matSelect();
    const overlay = TestBed.inject(OverlayContainer).getContainerElement();
    const search = (term: string) => {
      const input = overlay.querySelector<HTMLInputElement>('input')!;
      input.value = term;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
    };
    select.open();
    fixture.detectChanges();
    search('long');
    expect(overlay.querySelectorAll('ngs-option')).toHaveLength(1);
    expect(overlay.querySelector('ngs-option')?.textContent?.trim()).toBe('Long');
    search('dd/');
    expect(overlay.querySelector('ngs-option')?.textContent?.trim()).toBe('Short');
    search('missing');
    expect(overlay.querySelector('[role=status]')?.textContent?.trim()).toBe('No results');
    select.close();
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe('dd/MM/yy');
    select.open();
    fixture.detectChanges();
    expect(overlay.querySelectorAll('ngs-option')).toHaveLength(2);
    select.close();
  });
});
