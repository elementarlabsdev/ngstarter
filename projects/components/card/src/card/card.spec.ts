import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { provideCard } from '../config';
import { Card } from './card';

describe('Card appearance', () => {
  it('defaults to raised and preserves explicit outlines', () => {
    const fixture = TestBed.createComponent(Card);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains('ngs-card-raised')).toBe(true);
    fixture.componentRef.setInput('appearance', 'outlined');
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains('ngs-card-outlined')).toBe(true);
  });

  it('respects an application default', () => {
    TestBed.configureTestingModule({ providers: [provideCard({ appearance: 'filled' })] });
    expect(TestBed.createComponent(Card).componentInstance.appearance()).toBe('filled');
  });
});
