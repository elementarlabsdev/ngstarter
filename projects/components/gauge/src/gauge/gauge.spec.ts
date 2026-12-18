import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { GaugeValue } from '../gauge-value/gauge-value';
import { Gauge } from './gauge';

@Component({
  imports: [Gauge, GaugeValue],
  template: '<ngs-gauge value="100"><ngs-gauge-value>100%</ngs-gauge-value></ngs-gauge>',
})
class GaugeHost {}

describe('Gauge', () => {
  it('fits a narrow panel and scales the label with the available diameter', () => {
    const fixture = TestBed.createComponent(GaugeHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    host.style.display = 'block';
    host.style.setProperty('--ngs-gauge-size', '130px');
    host.style.setProperty('--ngs-gauge-value-font-size', 'min(25cqi, 32px)');
    const gauge = host.querySelector<HTMLElement>('ngs-gauge')!;
    const label = host.querySelector<HTMLElement>('ngs-gauge-value')!;

    for (const [width, diameter, font] of [[64, 64, 16], [180, 130, 32]]) {
      host.style.width = width + 'px';
      expect(gauge.offsetWidth).toBe(diameter);
      expect(gauge.offsetHeight).toBe(diameter);
      expect(getComputedStyle(label).fontSize).toBe(font + 'px');
    }
  });

  it('does not leave a round cap on an empty arc and restores it when the arc opens', () => {
    const fixture = TestBed.createComponent(Gauge);
    const host: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('value', 50);
    for (const arc of [0, -10, 180]) {
      fixture.componentRef.setInput('arc', arc);
      fixture.detectChanges();
      expect(host.querySelector('.bg')?.getAttribute('stroke-linecap')).toBe(arc > 0 ? 'round' : 'butt');
      expect(!!host.querySelector('.fill')).toBe(arc > 0);
    }
  });

  it('centers a partial arc and recalculates the fill after input changes', () => {
    const fixture = TestBed.createComponent(Gauge);
    const host: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('value', 50);
    fixture.detectChanges();
    expect(host.querySelector('.fill')?.getAttribute('stroke-dasharray')).toBe('180 360');
    fixture.componentRef.setInput('arc', 260);
    fixture.detectChanges();
    expect(host.querySelector('g')?.getAttribute('transform')).toBe('rotate(140 60 60)');
    expect(host.querySelector('.bg')?.getAttribute('stroke-dasharray')).toBe('260 360');
    expect(host.querySelector('.fill')?.getAttribute('stroke-dasharray')).toBe('130 360');
    fixture.componentRef.setInput('value', 110);
    fixture.detectChanges();
    expect(host.querySelector('.fill')?.getAttribute('stroke-dasharray')).toBe('260 360');
    fixture.componentRef.setInput('value', 0);
    fixture.detectChanges();
    expect(host.querySelector('.fill')).toBeNull();
  });
});
