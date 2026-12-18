import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { TextDivider } from './text-divider';

@Component({
  imports: [TextDivider],
  template: '<ngs-text-divider>internationalization_for_customer_accounts</ngs-text-divider>'
})
class DividerLabelHost {}

describe('TextDivider', () => {
  it('wraps long labels between two visible lines in narrow containers', () => {
    const fixture = TestBed.createComponent(DividerLabelHost);
    fixture.detectChanges();
    const divider: HTMLElement = fixture.nativeElement.querySelector('ngs-text-divider');
    divider.style.width = '180px';
    for (const dir of ['ltr', 'rtl']) {
      divider.dir = dir;
      expect(divider.scrollWidth).toBeLessThanOrEqual(divider.clientWidth);
      const start = divider.querySelector<HTMLElement>('.line-start')!;
      const end = divider.querySelector<HTMLElement>('.line-end')!;
      expect(start.offsetWidth).toBeGreaterThan(0);
      expect(start.offsetWidth).toBe(end.offsetWidth);
    }
  });
});
