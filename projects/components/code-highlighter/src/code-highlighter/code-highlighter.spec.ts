import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CodeHighlighter } from './code-highlighter';

describe('CodeHighlighter', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CodeHighlighter] }).compileComponents();
  });

  it('uses github-light by default and respects explicit Shiki themes', async () => {
    const fixture = TestBed.createComponent(CodeHighlighter);
    const host: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('code', 'const count = 1;');
    fixture.componentRef.setInput('language', 'ts');
    fixture.autoDetectChanges();

    await expect.poll(() => host.querySelector('pre.github-light code')?.textContent).toBe('const count = 1;');

    fixture.componentRef.setInput('theme', 'github-dark');
    await expect.poll(() => host.querySelector('pre.github-dark:not(.shiki-themes) code')?.textContent).toBe('const count = 1;');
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

  it('highlights single lines and inclusive ranges without a language selection', async () => {
    const fixture = TestBed.createComponent(CodeHighlighter);
    const host: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('code', 'a\nb\nc\nd');
    fixture.componentRef.setInput('highlightLines', [2]);
    fixture.autoDetectChanges();

    const lines = () => Array.from(host.querySelectorAll('.highlighted'), line => line.textContent);
    await expect.poll(lines).toEqual(['b']);
    fixture.componentRef.setInput('highlightLines', [[1], [3, 4]]);
    await expect.poll(lines).toEqual(['a', 'c', 'd']);
  });

  it('hides the copy action on empty code and reports clipboard failure', async () => {
    const fixture = TestBed.createComponent(CodeHighlighter);
    const host: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('code', 'sample');
    fixture.componentRef.setInput('showCopyButton', true);
    fixture.autoDetectChanges();
    const write = vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Denied'));
    try {
      await fixture.componentInstance.copyCode();
      fixture.detectChanges();
      expect(host.querySelector('[role=status]')?.textContent).toContain('Copy failed');
      expect(fixture.componentInstance.copied()).toBe(false);
      fixture.componentRef.setInput('title', 'another-file.ts');
      fixture.detectChanges();
      expect(host.querySelector('[role=status]')?.textContent).toBe('');
      write.mockResolvedValue(undefined);
      await fixture.componentInstance.copyCode();
      fixture.detectChanges();
      expect(host.querySelector('[role=status]')?.textContent).toContain('Copied');
      fixture.componentRef.setInput('code', '');
      fixture.detectChanges();
      expect(host.querySelector('button')).toBeNull();
      expect(host.textContent).toContain('Add code');
      expect(fixture.componentInstance.copied()).toBe(false);
    } finally {
      write.mockRestore();
    }
  });
});
