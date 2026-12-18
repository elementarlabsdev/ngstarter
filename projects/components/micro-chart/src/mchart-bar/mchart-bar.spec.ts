import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MchartBar } from './mchart-bar';

describe('MchartBar', () => {
  function setup() {
    const fixture = TestBed.createComponent(MchartBar);
    const host: HTMLElement = fixture.nativeElement;
    host.style.width = '240px';
    host.style.height = '100px';
    fixture.componentRef.setInput('data', [20, 30, 50]);
    fixture.detectChanges();
    return { fixture, host, ref: fixture.componentRef };
  }

  it('rebinds the bars, highlights and gradient when the same chart receives new inputs', () => {
    const { fixture, host, ref } = setup();
    expect(host.querySelectorAll('rect.bar')).toHaveLength(3);
    ref.setInput('data', [5, 20]);
    ref.setInput('highlight', true);
    ref.setInput('fillGradient', true);
    ref.setInput('radius', 4);
    ref.setInput('emphasizedIndex', 1);
    fixture.detectChanges();
    const bars = host.querySelectorAll<SVGRectElement>('rect.bar');
    expect(bars).toHaveLength(2);
    expect(bars[0].height.baseVal.value).toBe(25);
    expect(bars[0].rx.baseVal.value).toBe(4);
    expect(bars[0].classList.contains('muted')).toBe(true);
    expect(bars[1].getAttribute('fill')).toBe('url(#' + fixture.componentInstance.gradientId + ')');
    expect(host.querySelectorAll('rect.highlight')).toHaveLength(2);
    ref.setInput('highlight', false);
    ref.setInput('fillGradient', false);
    ref.setInput('data', [0, 0, 0, 0]);
    fixture.detectChanges();
    expect(host.querySelectorAll('rect.highlight')).toHaveLength(0);
    expect(host.querySelectorAll('rect.bar')).toHaveLength(4);
    expect(bars[0].height.baseVal.value).toBe(0);
    expect(bars[1].hasAttribute('fill')).toBe(false);
  });

  it('distinguishes empty, loading and ready data without keeping stale bars', () => {
    const { fixture, host, ref } = setup();
    ref.setInput('data', []);
    ref.setInput('emptyText', 'No sales');
    fixture.detectChanges();
    expect(host.querySelectorAll('rect.bar')).toHaveLength(0);
    expect(host.textContent).toContain('No sales');
    ref.setInput('loading', true);
    fixture.detectChanges();
    expect(host.getAttribute('aria-busy')).toBe('true');
    expect(host.querySelector('ngs-skeleton')).not.toBeNull();
    ref.setInput('loading', false);
    ref.setInput('data', [-5, 15]);
    fixture.detectChanges();
    expect(host.querySelector('ngs-mchart-state')).toBeNull();
    const bars = host.querySelectorAll<SVGRectElement>('rect.bar');
    expect(bars[0].y.baseVal.value).toBe(75);
    expect(bars[0].height.baseVal.value).toBe(25);
    expect(bars[1].height.baseVal.value).toBe(75);
  });
});
