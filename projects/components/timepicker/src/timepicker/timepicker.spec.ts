import { OverlayContainer } from '@angular/cdk/overlay';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, Label } from '@ngstarter-ui/components/form-field';
import { describe, expect, it, onTestFinished } from 'vitest';
import { TimepickerInput } from '../timepicker-input/timepicker-input';
import { Timepicker } from './timepicker';

@Component({
  imports: [FormField, Label, Timepicker, TimepickerInput],
  template: `
    <ngs-form-field>
      <ngs-label>Pick a time</ngs-label>
      <input [ngsTimepicker]="picker">
      <ngs-timepicker #picker/>
    </ngs-form-field>
  `
})
class TimepickerHost {}

describe('Timepicker placement', () => {
  it.each([
    { placement: 'below', fieldEdge: 'top', offset: '8px', limitedSpace: false },
    { placement: 'above', fieldEdge: 'bottom', offset: '8px', limitedSpace: false },
    { placement: 'above', fieldEdge: 'top', offset: '60vh', limitedSpace: true },
  ])('animates $placement the field with the select panel gap ($offset from $fieldEdge)', async ({
    placement, fieldEdge, offset, limitedSpace,
  }) => {
    const fixture = TestBed.createComponent(TimepickerHost);
    fixture.detectChanges();

    if (limitedSpace) {
      const styles = document.createElement('style');
      styles.textContent = '.cdk-overlay-container .cdk-overlay-pane .ngs-timepicker-panel { max-height: 100vh; }';
      document.head.append(styles);
      onTestFinished(() => styles.remove());
    }

    const formField: HTMLElement = fixture.nativeElement.querySelector('ngs-form-field');
    formField.style.setProperty('--ngs-field-height', '40px');
    Object.assign(formField.style, {
      position: 'fixed',
      left: '20px',
      width: '200px',
      [fieldEdge]: offset,
    });
    const gap = 6;
    const overlayContainer = TestBed.inject(OverlayContainer).getContainerElement();
    overlayContainer.style.setProperty('--ngs-select-panel-gap', `${gap}px`);
    formField.querySelector('input')!.click();

    const panel = overlayContainer.querySelector<HTMLElement>('.ngs-timepicker-panel')!;
    panel.style.animationPlayState = 'paused';
    fixture.detectChanges();
    await fixture.whenStable();

    const [animation] = panel.getAnimations();
    animation.currentTime = 0;

    const field = formField.querySelector('.ngs-form-field-container')!.getBoundingClientRect();
    const opening = panel.getBoundingClientRect();
    animation.finish();
    const opened = panel.getBoundingClientRect();

    expect(opening.height).toBeLessThan(opened.height);
    if (limitedSpace) {
      expect(opened.top).toBeCloseTo(gap, 0);
    }
    if (placement === 'above') {
      expect(opening.bottom).toBeCloseTo(field.top - gap, 0);
      expect(opened.bottom).toBeCloseTo(field.top - gap, 0);
    } else {
      expect(opening.top).toBeCloseTo(field.bottom + gap, 0);
      expect(opened.top).toBeCloseTo(field.bottom + gap, 0);
    }
  });
});

describe('Timepicker keyboard navigation', () => {
  it('focuses the last time, dismisses without committing and reopens for selection', async () => {
    const fixture = TestBed.createComponent(TimepickerHost);
    fixture.detectChanges();
    const field: HTMLInputElement = fixture.nativeElement.querySelector('input');
    const root = TestBed.inject(OverlayContainer).getContainerElement();
    const key = (key: string) => document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    field.focus();
    await fixture.whenStable();
    key('ArrowUp');
    expect(document.activeElement).toBe(root.querySelector('ngs-option:last-child'));
    key('Escape');
    expect(root.querySelector('.ngs-timepicker-panel')).toBeNull();
    expect(field.value).toBe('');
    field.click();
    await fixture.whenStable();
    key('ArrowDown');
    key('Enter');
    expect(field.value).not.toBe('');
    expect(root.querySelector('.ngs-timepicker-panel')).toBeNull();
  });
});
