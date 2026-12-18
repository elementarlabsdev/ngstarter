import { TestBed } from '@angular/core/testing';
import { FilterBuilder } from './filter-builder';

describe('FilterBuilder', () => {
  for (const appearance of ['grouped', 'rows']) {
    it(`keeps nested range fields accessible when resizing the ${appearance} filter`, async () => {
      const fixture = TestBed.createComponent(FilterBuilder);
      const host: HTMLElement = fixture.nativeElement;
      fixture.componentRef.setInput('fieldDefs', [{ name: 'Price', dataType: 'number', dataField: 'price' }]);
      fixture.componentRef.setInput('appearance', appearance);
      fixture.componentRef.setInput('value', [{
        logicalOperator: 'or',
        value: [{ logicalOperator: 'and', value: [{ value: ['price', 'isBetween', [2000, 4000]] }] }]
      }]);
      fixture.detectChanges();
      await fixture.whenStable();

      host.querySelector<HTMLButtonElement>('.condition-value')!.click();
      fixture.detectChanges();
      await fixture.whenStable();
      const minimum = host.querySelector<HTMLInputElement>('input[aria-label="Minimum"]')!;
      const maximum = host.querySelector<HTMLInputElement>('input[aria-label="Maximum"]')!;
      expect(minimum.value).toBe('2000');
      expect(maximum.value).toBe('4000');

      for (const width of [182, 252, 687]) {
        host.style.width = `${width}px`;
        const bounds = host.getBoundingClientRect();
        const start = minimum.closest('ngs-form-field')!.getBoundingClientRect();
        const end = maximum.closest('ngs-form-field')!.getBoundingClientRect();
        expect(start.width).toBeGreaterThan(0);
        expect(end.width).toBeGreaterThan(0);
        expect(start.left).toBeGreaterThanOrEqual(bounds.left);
        expect(end.right).toBeLessThanOrEqual(bounds.right);
        expect(start.bottom <= end.top || start.right <= end.left).toBe(true);
      }

      minimum.focus();
      maximum.focus();
      await fixture.whenStable();
      expect(document.activeElement).toBe(maximum);
    });
  }
});
