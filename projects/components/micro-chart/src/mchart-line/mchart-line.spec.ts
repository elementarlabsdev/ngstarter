import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MchartLine } from './mchart-line';

describe('MchartLine', () => {
  it('plots numeric samples proportionally, tracks the closest point and updates the area', () => {
    const fixture = TestBed.createComponent(MchartLine);
    const host = fixture.nativeElement as HTMLElement;
    host.style.width = '210px';
    host.style.height = '110px';
    fixture.componentRef.setInput('data', [20, 50, 80]);
    fixture.componentRef.setInput('xAccessor', (_: number, i: number) => [0, 10, 100][i]);
    fixture.componentRef.setInput('xScale', 'linear');
    fixture.componentRef.setInput('yDomain', [0, 100]);
    fixture.componentRef.setInput('showMarkers', true);
    fixture.componentRef.setInput('showArea', true);
    fixture.detectChanges();

    const svg = host.querySelector('svg')!;
    const line = svg.querySelector('.line')!;
    expect(line.getAttribute('d')).toBe('M5,85L25,55L205,25');
    const bounds = svg.getBoundingClientRect();
    svg.dispatchEvent(new MouseEvent('mousemove', {
      bubbles: true, clientX: bounds.left + 27, clientY: bounds.top + 52,
    }));
    expect(svg.querySelector('.marker-dot')?.getAttribute('cx')).toBe('25');
    fixture.componentRef.setInput('data', [10, 30, 90]);
    fixture.componentRef.setInput('xScale', 'point');
    fixture.detectChanges();
    expect(line.getAttribute('d')).toBe('M5,95L105,75L205,15');
    expect(svg.querySelector('.area')?.getAttribute('d')).toContain('L105,75');
    expect(svg.querySelectorAll('.marker-dot')).toHaveLength(1);
  });

  it('updates area, gradient and marker visibility without recreating the chart', () => {
    const fixture = TestBed.createComponent(MchartLine);
    const host: HTMLElement = fixture.nativeElement;
    host.style.width = '210px';
    host.style.height = '110px';
    const ref = fixture.componentRef;
    ref.setInput('data', [10, 30, 20]);
    fixture.detectChanges();
    const svg = host.querySelector('svg')!;
    expect(svg.querySelector('.area')).toBeNull();
    ref.setInput('showArea', true);
    ref.setInput('showMarkers', true);
    ref.setInput('fillAreaGradient', true);
    fixture.detectChanges();
    expect(svg.querySelector('.area')?.getAttribute('fill')).toBe('url(#' + fixture.componentInstance.gradientId + ')');
    const bounds = svg.getBoundingClientRect();
    svg.dispatchEvent(new MouseEvent('mousemove', {
      bubbles: true, clientX: bounds.left + 25, clientY: bounds.top + 30,
    }));
    expect(svg.querySelector('.marker-dot')?.getAttribute('opacity')).toBe('1');
    ref.setInput('showMarkers', false);
    ref.setInput('fillAreaGradient', false);
    fixture.detectChanges();
    expect(svg.querySelector('.marker-dot')?.getAttribute('opacity')).toBe('0');
    expect(svg.querySelector('.area')?.hasAttribute('fill')).toBe(false);
    ref.setInput('showArea', false);
    fixture.detectChanges();
    expect(svg.querySelector('.area')).toBeNull();
    ref.setInput('showMarkers', true);
    fixture.detectChanges();
    expect(svg.querySelectorAll('.marker-dot')).toHaveLength(1);
  });
});
