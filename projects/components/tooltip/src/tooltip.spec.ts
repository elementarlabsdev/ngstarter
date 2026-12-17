import { OverlayContainer } from '@angular/cdk/overlay';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Tooltip } from './tooltip';

@Component({
  imports: [Tooltip],
  template: `<button ngsTooltip="Edit project" ngsTooltipPositionAtOrigin [ngsTooltipShowDelay]="delay">Edit</button>`
})
class TooltipHost {
  delay = 0;
}

describe('Tooltip origin and visibility', () => {
  it('handles focus without pointer coordinates and closes on Escape', async () => {
    const fixture = TestBed.createComponent(TooltipHost);
    fixture.autoDetectChanges();
    const container = TestBed.inject(OverlayContainer).getContainerElement();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    button.focus();
    await expect.poll(() => container.querySelector('.ngs-tooltip-visible')?.textContent?.trim()).toBe('Edit project');
    button.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));
    expect(container.querySelector('ngs-tooltip-content')).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it('discards a pending tooltip when the pointer leaves before the delay', () => {
    const fixture = TestBed.createComponent(TooltipHost);
    fixture.componentInstance.delay = 500;
    fixture.detectChanges();
    const container = TestBed.inject(OverlayContainer).getContainerElement();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    button.dispatchEvent(new MouseEvent('mouseenter', {clientX: 15, clientY: 10}));
    expect(container.querySelector('ngs-tooltip-content')).not.toBeNull();
    button.dispatchEvent(new MouseEvent('mouseleave'));
    expect(container.querySelector('ngs-tooltip-content')).toBeNull();
  });
});
