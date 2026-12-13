import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Gauge } from './gauge';

describe('Gauge', () => {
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
