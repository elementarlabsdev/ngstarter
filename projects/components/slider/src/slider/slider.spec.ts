import '@angular/compiler';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Slider } from './slider';
import { SliderStartThumb } from '../slider-start-thumb';
import { SliderEndThumb } from '../slider-end-thumb';
import { SliderThumb } from '../slider-thumb';

@Component({
  standalone: true,
  imports: [Slider, SliderThumb],
  template: `
    <ngs-slider [min]="min()" [max]="max()" [step]="step()" [showTickMarks]="ticks()" [disabled]="disabled()">
      <input ngsSliderThumb [value]="value()">
    </ngs-slider>
  `
})
class TestComponent {
  min = signal(0);
  max = signal(100);
  step = signal(1);
  disabled = signal(false);
  value = signal(50);
  ticks = signal(false);
}

describe('Slider Integration Tests', () => {
  let fixture: ComponentFixture<TestComponent>;
  let component: TestComponent;
  let slider: Slider;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestComponent, Slider, SliderThumb]
    }).compileComponents();

    fixture = TestBed.createComponent(TestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    slider = (fixture.debugElement.children[0].componentInstance) as Slider;
  });

  it('places the ticks and the thumb on the same scale starting at min', () => {
    component.min.set(3);
    component.max.set(25);
    component.step.set(5);
    component.value.set(13);
    component.ticks.set(true);
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    const marks = root.querySelectorAll<HTMLElement>('.ngs-slider-tick-mark');
    expect(marks).toHaveLength(5);
    expect(root.querySelectorAll('.ngs-slider-tick-mark-active')).toHaveLength(3);
    const track = root.querySelector('.ngs-slider-track')!.getBoundingClientRect();
    expect(marks[0].getBoundingClientRect().left + 1).toBeCloseTo(track.left, 1);
    expect(marks[4].getBoundingClientRect().left + 1).toBeCloseTo(track.left + track.width * 20 / 22, 1);
    expect((slider as any)._calculateValueFromPercentage(10 / 22)).toBe(13);

    component.value.set(8);
    fixture.detectChanges();
    expect(root.querySelectorAll('.ngs-slider-tick-mark-active')).toHaveLength(2);
  });

  it('calculates pointer position from the visible track', () => {
    const track = fixture.nativeElement.querySelector('.ngs-slider-track');
    vi.spyOn(track, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 0, 100, 4));

    expect((slider as any)._calculatePercentage(35)).toBe(0.25);
  });

  it('should calculate value from percentage', () => {
    const value = (slider as any)._calculateValueFromPercentage(0.5);
    expect(value).toBe(50);
  });

  it('should respect step when calculating value', () => {
    component.step.set(10);
    fixture.detectChanges();
    const value = (slider as any)._calculateValueFromPercentage(0.26);
    expect(value).toBe(30);
  });

  it('should clamp value within min and max', () => {
    component.min.set(10);
    component.max.set(90);
    fixture.detectChanges();

    const valueLow = (slider as any)._calculateValueFromPercentage(-0.1);
    expect(valueLow).toBe(10);

    const valueHigh = (slider as any)._calculateValueFromPercentage(1.1);
    expect(valueHigh).toBe(90);
  });

  it('prevents the native range drag and focuses the thumb', async () => {
    const thumb = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const event = new MouseEvent('mousedown', { button: 0, bubbles: true, cancelable: true });

    thumb.dispatchEvent(event);
    thumb.ownerDocument.dispatchEvent(new MouseEvent('mouseup'));
    await fixture.whenStable();

    expect(event.defaultPrevented).toBe(true);
    expect(thumb.ownerDocument.activeElement).toBe(thumb);
  });

  it('preserves the value on grab and the pointer offset during a drag', async () => {
    const track = fixture.nativeElement.querySelector('.ngs-slider-track');
    const knob = fixture.nativeElement.querySelector('.ngs-slider-thumb-knob');
    const thumb = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const sliderThumb = slider._allThumbs()[0];
    vi.spyOn(track, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 8, 100, 4));
    vi.spyOn(knob, 'getBoundingClientRect').mockReturnValue(new DOMRect(50, 0, 20, 20));

    thumb.dispatchEvent(new MouseEvent('mousedown', {
      button: 0, bubbles: true, cancelable: true, clientX: 65, clientY: 10,
    }));
    await fixture.whenStable();
    expect(sliderThumb.renderedValue).toBe(50);

    thumb.ownerDocument.dispatchEvent(new MouseEvent('mousemove', { clientX: 85, clientY: 10 }));
    thumb.ownerDocument.dispatchEvent(new MouseEvent('mouseup'));
    await fixture.whenStable();
    expect(sliderThumb.renderedValue).toBe(70);
  });
});

describe('SliderThumb Integration Tests', () => {
  let fixture: ComponentFixture<TestComponent>;
  let thumb: SliderThumb;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestComponent, Slider, SliderThumb]
    }).compileComponents();

    fixture = TestBed.createComponent(TestComponent);
    fixture.detectChanges();
    const slider = (fixture.debugElement.children[0].componentInstance) as Slider;
    thumb = slider._allThumbs()[0];
  });

  it('should calculate percentage based on value', () => {
    (thumb as any)._value.set(25);
    expect(thumb.percentage).toBe(0.25);
  });

  it('should clamp value correctly', () => {
    const clamped = (thumb as any)._clampValue(150);
    expect(clamped).toBe(100);

    const clampedNegative = (thumb as any)._clampValue(-50);
    expect(clampedNegative).toBe(0);
  });
});

@Component({
  imports: [Slider, SliderStartThumb, SliderEndThumb],
  template: `
    <ngs-slider discrete>
      <input ngsSliderStartThumb [value]="20" [readonly]="locked()">
      <input ngsSliderEndThumb [value]="80">
    </ngs-slider>
  `
})
class RangeHost {
  readonly locked = signal(false);
}

describe('Range thumb interaction', () => {
  it('retains keyboard control of the focused thumb while hovering the other end', async () => {
    const fixture = TestBed.createComponent(RangeHost);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const start = host.querySelector('input')!;
    const track = host.querySelector('.ngs-slider-track')!.getBoundingClientRect();
    start.focus();
    start.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: track.right }));
    start.valueAsNumber = 30;
    start.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    expect(start.valueAsNumber).toBe(30);
    expect(start.classList.contains('ngs-slider-input-active')).toBe(true);
  });

  it('does not start a drag from a read-only thumb', async () => {
    const fixture = TestBed.createComponent(RangeHost);
    fixture.componentInstance.locked.set(true);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const start = host.querySelector('input')!;
    start.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    expect(host.querySelector('.ngs-slider-visual-thumb-dragging')).toBeNull();
    expect(start.valueAsNumber).toBe(20);
  });
});
