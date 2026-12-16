import { TestBed } from '@angular/core/testing';
import { ColorSwitcher } from './color-switcher';

describe('ColorSwitcher theme swatches', () => {
  it('uses the stylesheet defaults and gives explicit input precedence', async () => {
    const fixture = TestBed.createComponent(ColorSwitcher);
    const host: HTMLElement = fixture.nativeElement;
    host.style.setProperty('--ngs-swatch-colors', 'CanvasText ButtonText');
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const labels = () => Array.from(host.querySelectorAll('button'), button => button.ariaLabel);
    expect(labels()).toEqual(['CanvasText', 'ButtonText']);

    fixture.componentRef.setInput('colors', ['Highlight']);
    await fixture.whenStable();
    expect(labels()).toEqual(['Highlight']);
    host.querySelector('button')!.click();
    expect(fixture.componentInstance.value()).toBe('Highlight');

    fixture.componentRef.setInput('colors', []);
    await fixture.whenStable();
    expect(labels()).toEqual([]);
  });
});
