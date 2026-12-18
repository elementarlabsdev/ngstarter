import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MenuItem } from './menu-item';

describe('Menu item selection', () => {
  for (const role of ['menuitem', 'menuitem-checkbox', 'menuitem-radio']) {
    it(`reflects changes in checked and disabled state for ${role}`, () => {
      const fixture = TestBed.createComponent(MenuItem);
      const element: HTMLElement = fixture.nativeElement;
      fixture.componentRef.setInput('role', role);
      for (const selected of [false, true, false]) {
        for (const disabled of [false, true]) {
          fixture.componentRef.setInput('selected', selected);
          fixture.componentRef.setInput('disabled', disabled);
          fixture.detectChanges();
          expect(element.getAttribute('role')).toBe(role.replace('-', ''));
          expect(element.getAttribute('aria-checked')).toBe(role === 'menuitem' ? null : String(selected));
          expect(element.getAttribute('aria-disabled')).toBe(String(disabled));
          expect(element.classList.contains('ngs-menu-item-selected')).toBe(selected);
          expect(!!element.querySelector('.indicator')).toBe(selected || role !== 'menuitem');
          expect(!!element.querySelector('.indicator svg')).toBe(selected && role !== 'menuitem-radio');
          if (role === 'menuitem-radio') {
            const indicator = element.querySelector('.indicator')!;
            expect(getComputedStyle(indicator).backgroundImage.includes('radial-gradient')).toBe(selected);
          }
          expect(element.querySelector('input, button')).toBeNull();
        }
      }
    });
  }
});
