import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Divider } from './divider';

@Component({
  imports: [Divider],
  template: '<ngs-divider vertical inset [fixedHeight]="fixed()"/>',
  styles: `
    :host {
      display: block;
      height: 80px;
      --ngs-divider-inset-block: 12px;
      --ngs-divider-vertical-fixed-height: 32px;
    }
  `
})
class DividerHost {
  readonly fixed = signal(false);
}

describe('Divider', () => {
  it('includes both insets in the available height of a vertical divider', () => {
    const fixture = TestBed.createComponent(DividerHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const divider = host.querySelector<HTMLElement>('ngs-divider')!;
    expect(divider.offsetHeight).toBe(56);
    fixture.componentInstance.fixed.set(true);
    fixture.detectChanges();
    expect(divider.offsetHeight).toBe(32);
    host.style.height = '44px';
    expect(divider.offsetHeight).toBe(20);
  });
});
