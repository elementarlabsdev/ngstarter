import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { GridFile } from '../grid-file/grid-file';
import { FileIconDirective } from '../file-icon.directive';
import { GridFileControlDirective } from '../grid-file-control.directive';
import { FilesGridView } from '../types';
import { FilesGrid } from './files-grid';

@Component({
  imports: [FilesGrid, GridFile, FileIconDirective, GridFileControlDirective],
  template: `
    <ngs-files-grid [(view)]="view" [showViewSwitcher]="switcher()" [showHeader]="header()"
                    (fileSelected)="add($event)">
      @for (state of states(); track state) {
        <ngs-grid-file [name]="state" [state]="state" size="8 MB" [progress]="42"
                       [preview]="preview()" [showControls]="controls()"
                       (fileAction)="action($event)" (fileSelected)="replace($event)"/>
      }
    </ngs-files-grid>
    <ngs-files-grid view="compact">
      <ngs-grid-file name="Custom" state="uploaded">
        <span ngsFileIcon>Custom preview</span>
        <button ngsGridFileControl (click)="custom()">Open file</button>
      </ngs-grid-file>
    </ngs-files-grid>
  `
})
class GridExample {
  readonly view = signal<FilesGridView>('gallery');
  readonly switcher = signal(true);
  readonly header = signal(true);
  readonly controls = signal(true);
  readonly preview = signal<string | undefined>(undefined);
  readonly states = signal(['ready', 'uploading', 'uploaded', 'error', 'paused', 'rejected']);
  readonly action = vi.fn();
  readonly replace = vi.fn();
  readonly add = vi.fn();
  readonly custom = vi.fn();
}

describe('FilesGrid', () => {
  function setup() {
    const fixture = TestBed.createComponent(GridExample);
    fixture.detectChanges();
    const [grid, other] = (fixture.nativeElement as HTMLElement).querySelectorAll('ngs-files-grid');
    const switchTo = (view: FilesGridView) => {
      grid.querySelector<HTMLButtonElement>(`button[title="${view}" i]`)?.click();
      fixture.detectChanges();
    };
    return { fixture, example: fixture.componentInstance, grid, other, switchTo };
  }

  it('keeps each file mounted and preserves progress and actions across all three views', () => {
    const { example, grid, other, switchTo } = setup();
    const rows = Array.from(grid.querySelectorAll('ngs-grid-file'));
    expect(grid.querySelector('.count')?.textContent).toBe('6');
    for (const view of ['compact', 'focus', 'gallery'] as const) {
      switchTo(view);
      expect(example.view()).toBe(view);
      expect(grid.getAttribute('data-view')).toBe(view);
      expect(other.getAttribute('data-view')).toBe('compact');
      expect(grid.querySelectorAll('[aria-pressed="true"]')).toHaveLength(1);
      const next = grid.querySelectorAll('ngs-grid-file');
      rows.forEach((row, i) => {
        expect(next[i]).toBe(row);
        expect(row.getAttribute('data-view')).toBe(view);
        const state = example.states()[i];
        const progress = row.querySelectorAll('[role="progressbar"]');
        if (state === 'uploading' || state === 'paused') {
          expect(progress).toHaveLength(1);
          expect(progress[0].getAttribute('aria-valuenow')).toBe('42');
          expect(progress[0].getAttribute('aria-label')).toBe(state);
          expect(row.textContent).toContain('42%');
        } else {
          expect(progress).toHaveLength(0);
        }
        const action = ['upload', 'pause', '', 'retry', 'resume', 'replace'][i];
        const button = row.querySelector<HTMLButtonElement>('button.primary');
        if (action && action !== 'replace') {
          button!.click();
          expect(example.action).toHaveBeenLastCalledWith(action);
        } else {
          expect(!!button).toBe(action === 'replace');
        }
        const remove = row.querySelectorAll<HTMLButtonElement>('button[aria-label^="Remove "]');
        expect(remove).toHaveLength(1);
        remove[0].click();
        expect(example.action).toHaveBeenLastCalledWith('remove');
      });
    }
  });

  it('uses the default artwork for missing or failed gallery previews and retries changed URLs', () => {
    const { example, fixture, grid } = setup();
    const first = grid.querySelector('ngs-grid-file')!;
    expect(first.querySelector('.document')).toBeTruthy();
    example.preview.set('first.svg');
    fixture.detectChanges();
    first.querySelector('img')!.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(first.querySelector('.document')).toBeTruthy();
    example.preview.set('next.svg');
    fixture.detectChanges();
    expect(first.querySelector('img')?.getAttribute('src')).toBe('next.svg');
  });

  it('supports a fixed view, projected content and an empty grid', () => {
    const { example, fixture, grid, other } = setup();
    example.view.set('focus');
    example.switcher.set(false);
    example.controls.set(false);
    fixture.detectChanges();
    expect(grid.querySelector('ngs-segmented')).toBeNull();
    expect(grid.querySelector('ngs-grid-file button')).toBeNull();
    expect(grid.querySelectorAll('.stack')).toHaveLength(6);
    expect(other.textContent).toContain('Custom preview');
    expect(other.querySelectorAll('ngs-grid-file button')).toHaveLength(1);
    other.querySelector<HTMLButtonElement>('button[ngsGridFileControl]')!.click();
    expect(example.custom).toHaveBeenCalledOnce();
    example.states.set([]);
    fixture.detectChanges();
    expect(grid.textContent).toContain('No files selected');
    example.header.set(false);
    fixture.detectChanges();
    expect(grid.textContent?.trim()).toBe('');
  });
});
