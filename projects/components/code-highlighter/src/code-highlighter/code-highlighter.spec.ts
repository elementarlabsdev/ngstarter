import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { CodeHighlighter } from './code-highlighter';

describe('CodeHighlighter', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CodeHighlighter] }).compileComponents();
  });

  it('uses the Aero panel by default and respects explicit Shiki themes', async () => {
    const fixture = TestBed.createComponent(CodeHighlighter);
    const host: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('code', 'const count = 1;');
    fixture.componentRef.setInput('language', 'ts');
    fixture.autoDetectChanges();

    await expect.poll(() => host.querySelector('pre.aero-dark code')?.textContent).toBe('const count = 1;');
    expect(host.classList.contains('ngs-code-aero')).toBe(true);

    fixture.componentRef.setInput('theme', 'github-light');
    await expect.poll(() => host.querySelector('pre.github-light code')?.textContent).toBe('const count = 1;');
    expect(host.classList.contains('ngs-code-aero')).toBe(false);
  });

  it('discards an earlier highlight when the code is cleared during rendering', async () => {
    const fixture = TestBed.createComponent(CodeHighlighter);
    fixture.componentRef.setInput('code', 'old');
    fixture.detectChanges();
    fixture.componentRef.setInput('code', '');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.componentInstance.isLoading()).toBe(false);
    expect(fixture.nativeElement.querySelector('pre code').textContent).toBe('');
  });
});
