import '@angular/compiler';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { Paginator } from './paginator';

@Component({
  imports: [Paginator],
  template: `
    <footer>
      <ngs-paginator hidePageSize [length]="14" [pageSize]="10" />
    </footer>
  `,
  styles: 'footer { display: flex; justify-content: center; align-items: center; height: 56px; width: 320px; }',
})
class PaginatorFooterHost {}

describe('Paginator in a flex footer', () => {
  it('centers the full range and navigation on one line', () => {
    const fixture = TestBed.createComponent(PaginatorFooterHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const footer = host.querySelector('footer')!.getBoundingClientRect();
    const paginator = host.querySelector('ngs-paginator')!.getBoundingClientRect();
    const label = host.querySelector('.ngs-paginator-range-label')!;
    const navigation = host.querySelector('.ngs-paginator-navigation')!.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(label);
    expect(label.textContent?.trim()).toBe('1 – 10 of 14');
    expect(range.getClientRects()).toHaveLength(1);
    expect(paginator.width).toBeLessThan(footer.width);
    expect(paginator.left + paginator.width / 2).toBeCloseTo(footer.left + footer.width / 2, 1);
    expect(label.getBoundingClientRect().left).toBeGreaterThanOrEqual(paginator.left);
    expect(navigation.right).toBeLessThanOrEqual(paginator.right);
    expect(paginator.height).toBeLessThanOrEqual(footer.height);
  });
});

describe('Paginator numbered navigation', () => {
  it('moves the window and emits zero-based page indexes once', () => {
    const fixture = TestBed.createComponent(Paginator);
    const emitted = vi.fn();
    fixture.componentInstance.page.subscribe(emitted);
    const pages = (): HTMLButtonElement[] =>
      Array.from(fixture.nativeElement.querySelectorAll('.ngs-paginator-page'));
    for (const [key, value] of Object.entries({ length: 500, pageSize: 10, hidePageSize: true })) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    expect(pages()).toHaveLength(0);
    fixture.componentRef.setInput('showPageNumbers', true);
    fixture.detectChanges();
    expect(pages().map((b) => b.textContent?.trim())).toEqual(['1', '2', '3', '4', '50']);
    pages()[2].click();
    fixture.detectChanges();
    expect(pages()[2].getAttribute('aria-current')).toBe('page');
    pages()[2].click();
    expect(emitted).toHaveBeenCalledTimes(1);
    expect(emitted).toHaveBeenCalledWith({
      previousPageIndex: 0,
      pageIndex: 2,
      length: 500,
      pageSize: 10,
    });
    fixture.componentRef.setInput('pageIndex', 24);
    fixture.detectChanges();
    expect(pages().map((b) => b.textContent?.trim())).toEqual(['1', '24', '25', '26', '50']);
    expect(fixture.nativeElement.querySelectorAll('.page-gap')).toHaveLength(2);
    pages().at(-1)!.click();
    fixture.detectChanges();
    expect(pages().map((b) => b.textContent?.trim())).toEqual(['1', '47', '48', '49', '50']);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(pages().every((b) => b.disabled)).toBe(true);
    fixture.componentRef.setInput('lengthKnown', false);
    fixture.detectChanges();
    expect(pages()).toHaveLength(0);
  });
});
