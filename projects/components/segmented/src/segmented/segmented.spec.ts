import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Ripple } from '@ngstarter-ui/components/core';
import { describe, expect, it } from 'vitest';
import { SegmentedButton } from '../segmented-button/segmented-button';
import { Segmented } from './segmented';

@Component({
  imports: [Segmented, SegmentedButton],
  template: `
    <ngs-segmented [(value)]="value" [disabled]="disabled()" [readonly]="readonly()">
      <button type="button" ngs-segmented-button value="a">{{ label() }}</button>
      <ngs-segmented-button value="b">Second</ngs-segmented-button>
      <ngs-segmented-button value="c" disabled>Third</ngs-segmented-button>
    </ngs-segmented>
  `
})
class SegmentedTestHost {
  value = signal('a');
  label = signal('First');
  disabled = signal(false);
  readonly = signal(false);
}

describe('Segmented controls', () => {
  it('keeps the highlight under the selected option as a sibling label or direction changes', async () => {
    const fixture = TestBed.createComponent(SegmentedTestHost);
    fixture.componentInstance.value.set('b');
    fixture.autoDetectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const thumb = host.querySelector<HTMLElement>('.ngs-segmented-thumb')!;
    const selected = host.querySelector<HTMLElement>('.is-selected')!;
    const aligned = () => {
      const rect = thumb.getBoundingClientRect();
      const choice = selected.getBoundingClientRect();
      return choice.width > 0 && Math.abs(rect.left - choice.left) < 1 && Math.abs(rect.width - choice.width) < 1;
    };
    await expect.poll(aligned).toBe(true);
    const start = selected.offsetLeft;
    fixture.componentInstance.label.set('A much longer translated title');
    await fixture.whenStable();
    expect(selected.offsetLeft).toBeGreaterThan(start);
    await expect.poll(aligned).toBe(true);
    host.dir = 'rtl';
    await expect.poll(aligned).toBe(true);
  });

  it('tracks the row and height when the selected option wraps', async () => {
    const fixture = TestBed.createComponent(SegmentedTestHost);
    fixture.componentInstance.value.set('b');
    fixture.autoDetectChanges();
    const group = fixture.nativeElement.querySelector('ngs-segmented') as HTMLElement;
    group.style.flexWrap = 'wrap';
    group.style.width = '90px';
    for (const item of group.querySelectorAll<HTMLElement>('.ngs-segmented-button')) {
      item.style.width = '70px';
      item.style.height = '32px';
    }
    const selected = group.querySelector<HTMLElement>('.is-selected')!;
    const thumb = group.querySelector<HTMLElement>('.ngs-segmented-thumb')!;
    await expect.poll(() => selected.offsetTop).toBeGreaterThan(0);
    await expect.poll(() => thumb.offsetTop).toBe(selected.offsetTop);
    expect(thumb.offsetHeight).toBe(selected.offsetHeight);
  });

  it('restores press feedback only after both group restrictions are lifted', () => {
    const fixture = TestBed.createComponent(SegmentedTestHost);
    fixture.detectChanges();
    const ripple = fixture.debugElement.query(By.directive(Ripple)).injector.get(Ripple);
    const group = fixture.componentInstance;
    expect(ripple.disabled()).toBe(false);
    group.readonly.set(true);
    fixture.detectChanges();
    expect(ripple.disabled()).toBe(true);
    group.disabled.set(true);
    group.readonly.set(false);
    fixture.detectChanges();
    expect(ripple.disabled()).toBe(true);
    group.disabled.set(false);
    fixture.detectChanges();
    expect(ripple.disabled()).toBe(false);
  });

  for (const key of ['Enter', ' ']) {
    it(`selects a custom button with ${key} but respects read-only and disabled states`, () => {
      const fixture = TestBed.createComponent(SegmentedTestHost);
      fixture.detectChanges();
      const host: HTMLElement = fixture.nativeElement;
      const [first, second, third] = host.querySelectorAll<HTMLElement>('.ngs-segmented-button');
      const press = (item: HTMLElement) => item.dispatchEvent(new KeyboardEvent('keydown', {key}));
      const model = fixture.componentInstance;
      expect(second.tabIndex).toBe(0);
      expect(third.tabIndex).toBe(-1);
      press(third);
      expect(model.value()).toBe('a');
      press(second);
      fixture.detectChanges();
      expect(model.value()).toBe('b');
      expect(second.getAttribute('aria-pressed')).toBe('true');
      first.click();
      model.readonly.set(true);
      fixture.detectChanges();
      press(second);
      expect(model.value()).toBe('a');
      model.readonly.set(false);
      model.disabled.set(true);
      fixture.detectChanges();
      expect(first.matches(':disabled')).toBe(true);
      expect(second.tabIndex).toBe(-1);
      expect(second.getAttribute('aria-disabled')).toBe('true');
      press(second);
      expect(model.value()).toBe('a');
    });
  }
});
