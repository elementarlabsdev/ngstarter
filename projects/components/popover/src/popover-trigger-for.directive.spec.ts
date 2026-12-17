import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OverlayContainer } from '@angular/cdk/overlay';
import { describe, expect, it } from 'vitest';
import { Popover } from './popover/popover';
import { PopoverTriggerForDirective } from './popover-trigger-for.directive';

@Component({
  imports: [Popover, PopoverTriggerForDirective],
  template: `
    <button [ngsPopoverTriggerFor]="panel" [trigger]="mode" [delay]="0"
            (closed)="closed = closed + 1">Details</button>
    <ngs-popover #panel><button>Action</button></ngs-popover>
  `
})
class PopoverTestHost {
  mode: 'click' | 'hover' = 'click';
  closed = 0;
}

describe('Popover trigger state', () => {
  it('restores focus on Escape and removes the overlay each time', () => {
    const fixture = TestBed.createComponent(PopoverTestHost);
    const container = TestBed.inject(OverlayContainer).getContainerElement();
    const origin: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    fixture.detectChanges();
    for (let count = 1; count <= 2; count++) {
      origin.click();
      fixture.detectChanges();
      expect(origin.getAttribute('aria-expanded')).toBe('true');
      const action = container.querySelector('button')!;
      action.focus();
      action.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));
      fixture.detectChanges();
      expect(document.activeElement).toBe(origin);
      expect(origin.getAttribute('aria-expanded')).toBe('false');
      expect(container.querySelector('.cdk-overlay-pane')).toBeNull();
      expect(fixture.componentInstance.closed).toBe(count);
    }
  });

  it('cancels the delayed close when the pointer returns to the origin', async () => {
    const fixture = TestBed.createComponent(PopoverTestHost);
    fixture.componentInstance.mode = 'hover';
    fixture.autoDetectChanges();
    fixture.detectChanges();
    const origin: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    origin.dispatchEvent(new MouseEvent('mouseenter'));
    await expect.poll(() => origin.getAttribute('aria-expanded')).toBe('true');
    origin.dispatchEvent(new MouseEvent('mouseleave'));
    origin.dispatchEvent(new MouseEvent('mouseenter'));
    await new Promise(resolve => setTimeout(resolve, 550));
    expect(fixture.componentInstance.closed).toBe(0);
    expect(origin.getAttribute('aria-expanded')).toBe('true');
  });
});
