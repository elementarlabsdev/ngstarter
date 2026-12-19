import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { File as FileRow } from '../file/file';
import { FileControl } from '../file-control/file-control';
import { FileIconDirective } from '../file-icon.directive';
import { FileList } from './file-list';

@Component({
  imports: [FileList, FileRow, FileControl, FileIconDirective],
  template: `
    <ngs-file-list [showHeader]="header()" (fileSelected)="add($event)">
      @for (id of ids(); track id) {
        <ngs-file name="Brief" [state]="state()" size="2 MB" [progress]="42" [showControls]="controls()"
                  (fileAction)="action($event)" (fileSelected)="replace($event)"/>
      }
    </ngs-file-list>
    <ngs-file name="Custom" state="uploaded">
      <span ngsFileIcon>Custom icon</span>
      <button type="button" ngs-file-control (click)="custom()">Open file</button>
    </ngs-file>
  `
})
class Example {
  readonly ids = signal([1, 2]);
  readonly state = signal('ready');
  readonly header = signal(true);
  readonly controls = signal(true);
  readonly action = vi.fn();
  readonly add = vi.fn();
  readonly replace = vi.fn();
  readonly custom = vi.fn();
}

describe('FileList', () => {
  function setup() {
    const fixture = TestBed.createComponent(Example);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const list = root.querySelector('ngs-file-list')!;
    return { fixture, example: fixture.componentInstance, root, list, row: list.querySelector('ngs-file')! };
  }

  it('counts projected rows, including duplicate names, and handles an empty list', () => {
    const { fixture, example, list } = setup();
    expect(list.querySelector('.count')?.textContent).toBe('2');
    expect(list.querySelectorAll('[role="listitem"]')).toHaveLength(2);
    example.ids.set([]);
    fixture.detectChanges();
    expect(list.querySelector('.count')?.textContent).toBe('0');
    expect(list.textContent).toContain('No files selected');
    expect(list.querySelector('button')?.textContent).toContain('Add files');
    example.header.set(false);
    fixture.detectChanges();
    expect(list.textContent?.trim()).toBe('');
  });

  it('switches badges, actions and progress without changing the supplied state', () => {
    const { fixture, example, row } = setup();
    for (const [state, label] of [
      ['ready', 'Upload'], ['uploading', 'Pause'], ['paused', 'Resume'], ['error', 'Retry'],
      ['rejected', 'Replace'], ['uploaded', '']
    ]) {
      example.state.set(state);
      fixture.detectChanges();
      expect(row.querySelector('.document')).toBeTruthy();
      expect(!!row.querySelector('.badge')).toBe(state !== 'ready');
      const button = row.querySelector<HTMLButtonElement>('.primary');
      if (label) {
        expect(button?.getAttribute('aria-label')).toBe(label + ' Brief');
        if (state !== 'rejected') {
          button!.click();
          expect(example.action).toHaveBeenLastCalledWith(label.toLowerCase());
        }
      } else {
        expect(button).toBeNull();
      }
      expect(row.querySelector('.info')?.textContent).toContain('2 MB');
      expect(row.textContent?.includes('42%')).toBe(['paused', 'uploading'].includes(state));
      row.querySelector<HTMLButtonElement>('[aria-label="Remove Brief"]')!.click();
      expect(example.action).toHaveBeenLastCalledWith('remove');
      expect(row.getAttribute('data-state')).toBe(state);
    }
    example.controls.set(false);
    fixture.detectChanges();
    expect(row.querySelector('button')).toBeNull();
  });

  it('routes multiple additions and a single replacement to separate outputs', () => {
    const { fixture, example, row, list } = setup();
    example.state.set('rejected');
    fixture.detectChanges();
    const pick = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(function (this: HTMLInputElement) {
      const data = new DataTransfer();
      data.items.add(new File(['foo'], 'item'));
      if (this.multiple) data.items.add(new File(['bar'], 'item'));
      this.files = data.files;
      this.dispatchEvent(new Event('change'));
    });
    try {
      list.querySelector<HTMLButtonElement>('.header button')!.click();
      expect(example.add).toHaveBeenCalledOnce();
      expect(example.add.mock.calls[0][0].files).toHaveLength(2);
      expect(example.replace).not.toHaveBeenCalled();
      row.querySelector<HTMLButtonElement>('.primary')!.click();
      expect(example.replace).toHaveBeenCalledOnce();
      expect(example.replace.mock.calls[0][0].files).toHaveLength(1);
      expect(example.action).not.toHaveBeenCalled();
    } finally {
      pick.mockRestore();
    }
  });

  it('preserves projected icons and actions without duplicating the defaults', () => {
    const { root, example } = setup();
    const custom = root.querySelector('ngs-file[name="Custom"]')!;
    expect(custom.textContent).toContain('Custom icon');
    expect(custom.querySelector('.document')).toBeNull();
    expect(custom.querySelectorAll('button')).toHaveLength(1);
    custom.querySelector('button')!.click();
    expect(example.custom).toHaveBeenCalledOnce();
  });
});
