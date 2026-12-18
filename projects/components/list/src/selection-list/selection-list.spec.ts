import '@angular/compiler';
import { Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ListOption } from '../list-option/list-option';
import { SelectionList } from './selection-list';

@Component({
  imports: [SelectionList, ListOption],
  template: `
    <ngs-selection-list [multiple]="multiple" [disabled]="disabled">
      <ngs-list-option [selected]="true">First</ngs-list-option>
      <ngs-list-option disabled>Locked</ngs-list-option>
      <ngs-list-option>Last</ngs-list-option>
    </ngs-selection-list>
  `,
})
class SelectionHost {
  readonly list = viewChild.required(SelectionList);
  multiple = false;
  disabled = false;
}

describe('SelectionList', () => {
  for (const multiple of [false, true]) {
    it(`moves focus past disabled rows and updates selection (multiple=${multiple})`, () => {
      const fixture = TestBed.createComponent(SelectionHost);
      fixture.componentInstance.multiple = multiple;
      fixture.detectChanges();
      const list = fixture.componentInstance.list();
      const [first, , last] = list.options();
      expect(list.selectedOptions.selected).toEqual([first]);
      const rows = fixture.nativeElement.querySelectorAll('ngs-list-option');
      const indicator = rows[0].firstElementChild;
      expect(indicator.localName).toBe(multiple ? 'ngs-checkbox' : 'ngs-radio-button');
      expect(indicator.hasAttribute('inert')).toBe(true);
      first.focus();
      rows[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      fixture.detectChanges();
      expect(document.activeElement).toBe(rows[2]);
      expect(list.tabStop()).toBe(last);
      rows[2].dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
      fixture.detectChanges();
      expect(list.selectedOptions.selected).toEqual(multiple ? [first, last] : [last]);
      expect(first.selected()).toBe(multiple);
      expect(last.selected()).toBe(true);
      if (multiple) {
        rows[0].click();
        fixture.detectChanges();
        expect(list.selectedOptions.selected).toEqual([last]);
      }
    });
  }

  it('keeps the radio indicator centered and the row stable when selection moves', () => {
    const fixture = TestBed.createComponent(SelectionHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const rows = host.querySelectorAll('ngs-list-option');
    const heights = Array.from(rows, row => row.getBoundingClientRect().height);
    for (const index of [0, 2]) {
      if (index === 2) {
        rows[index].dispatchEvent(new MouseEvent('click'));
        fixture.detectChanges();
      }
      const row = rows[index];
      const indicator = row.querySelector('.ngs-radio-button-outer-circle')!;
      const ring = indicator.getBoundingClientRect();
      const bounds = row.getBoundingClientRect();
      expect(ring.width).toBeGreaterThan(0);
      expect(ring.width).toBe(ring.height);
      expect(row.getAttribute('aria-selected')).toBe('true');
      expect(ring.top + ring.height / 2).toBeCloseTo(bounds.top + bounds.height / 2, 1);
      expect(Array.from(rows, item => item.getBoundingClientRect().height)).toEqual(heights);
    }
  });

  it('prevents keyboard and pointer selection on a disabled list', () => {
    const fixture = TestBed.createComponent(SelectionHost);
    fixture.componentInstance.disabled = true;
    fixture.detectChanges();
    const list = fixture.componentInstance.list();
    const row = fixture.nativeElement.querySelectorAll('ngs-list-option')[2];
    row.click();
    row.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(list.tabStop()).toBeUndefined();
    expect(list.options()[2].selected()).toBe(false);
  });
});
