import { TestBed } from '@angular/core/testing';
import { MchartPie } from './mchart-pie';

describe('MchartPie', () => {
  it('keeps equal slices distinct and maps legend hover to the source index', () => {
    const fixture = TestBed.createComponent(MchartPie);
    const host: HTMLElement = fixture.nativeElement;
    host.style.width = '300px';
    host.style.height = '140px';
    fixture.componentRef.setInput('data', [8, 8, 20]);
    fixture.componentRef.setInput('labels', ['Design', 'Sales', 'Operations']);
    fixture.componentRef.setInput('showLegend', true);
    fixture.componentRef.setInput('legendContainerWidth', 120);
    fixture.detectChanges();
    const slices = Array.from(host.querySelectorAll<SVGPathElement>('path.data-item'));
    const items = host.querySelectorAll('g.legend-item');
    expect(slices.map(path => path.dataset['index'])).toEqual(['0', '1', '2']);
    expect(new Set(slices.map(path => getComputedStyle(path).fill)).size).toBe(3);
    items.forEach((item, i) => {
      expect(getComputedStyle(item.querySelector('rect')!).fill).toBe(getComputedStyle(slices[i]).fill);
      item.dispatchEvent(new MouseEvent('mouseenter'));
      expect(host.querySelector('path.active')).toBe(slices[i]);
      item.dispatchEvent(new MouseEvent('mouseleave'));
      expect(host.querySelector('path.active')).toBeNull();
    });
    fixture.componentRef.setInput('data', [7, 7]);
    fixture.detectChanges();
    expect(host.querySelectorAll('g.legend-item').length).toBe(2);
    expect(host.querySelectorAll('path.data-item').length).toBe(2);
  });
});
