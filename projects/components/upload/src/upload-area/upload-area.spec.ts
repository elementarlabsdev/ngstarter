import { Component } from '@angular/core';
import { UploadTriggerDirective } from '../upload-trigger.directive';
import { UploadAreaMainStateDirective } from '../upload-area-main-state.directive';
import { UploadAreaInvalidStateDirective } from '../upload-area-invalid-state.directive';
import { UploadAreaDropStateDirective } from '../upload-area-drop-state.directive';
import { UploadAreaIconDirective } from '../upload-area-icon.directive';
import { TestBed } from '@angular/core/testing';
import { UploadArea } from './upload-area';

describe('UploadArea drop', () => {
  it('accepts files without an accept mask and emits only one in single-file mode', () => {
    const fixture = TestBed.createComponent(UploadArea);
    fixture.detectChanges();
    const selected = vi.fn();
    fixture.componentInstance.fileSelected.subscribe(selected);
    const dataTransfer = new DataTransfer();
    const first = new File(['first'], 'first.txt', { type: 'text/plain' });
    dataTransfer.items.add(first);
    dataTransfer.items.add(new File(['second'], 'second.txt', { type: 'text/plain' }));
    fixture.nativeElement.dispatchEvent(new DragEvent('drop', { dataTransfer }));

    expect(selected).toHaveBeenCalledOnce();
    const [{ files, fileList, multiple }] = selected.mock.calls[0];
    expect(files).toEqual([first]);
    expect(Array.from(fileList)).toEqual([first]);
    expect(multiple).toBe(false);
  });

  it('previews a mixed drop consistently with the files accepted on release', () => {
    const fixture = TestBed.createComponent(UploadArea);
    fixture.componentRef.setInput('accept', 'image/*');
    fixture.detectChanges();
    const selected = vi.fn();
    fixture.componentInstance.fileSelected.subscribe(selected);
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File(['text'], 'notes.txt', { type: 'text/plain' }));
    const enter = () => {
      fixture.nativeElement.dispatchEvent(new DragEvent('dragenter', { dataTransfer }));
      fixture.detectChanges();
    };
    enter();
    expect(fixture.nativeElement.classList.contains('is-drop-invalid')).toBe(true);
    const image = new File(['photo'], 'photo.png', { type: 'image/png' });
    dataTransfer.items.add(image);
    enter();
    expect(fixture.nativeElement.classList.contains('is-drop-active')).toBe(true);
    expect(fixture.nativeElement.classList.contains('is-drop-invalid')).toBe(false);
    fixture.nativeElement.dispatchEvent(new DragEvent('drop', { dataTransfer }));
    fixture.detectChanges();
    expect(selected.mock.calls[0][0].files).toEqual([image]);
    expect(fixture.nativeElement.classList.contains('is-drop-active')).toBe(false);
  });
});

@Component({
  imports: [
    UploadArea, UploadTriggerDirective, UploadAreaIconDirective,
    UploadAreaMainStateDirective, UploadAreaDropStateDirective, UploadAreaInvalidStateDirective
  ],
  template: `
    <ngs-upload-area ngsUploadTrigger accept="image/*" (fileSelected)="selected()">
      <span ngsUploadAreaIcon>Custom icon</span>
      <ng-container ngsUploadAreaMainState><button>Custom browse</button></ng-container>
      <ng-container ngsUploadAreaDropState>Custom drop</ng-container>
      <ng-container ngsUploadAreaInvalidState>Custom rejection</ng-container>
    </ngs-upload-area>
    <ngs-upload-area>Plain content</ngs-upload-area>
  `
})
class CustomUpload {
  selected = vi.fn();
}

function transfer(...files: File[]) {
  const dataTransfer = new DataTransfer();
  for (const file of files) dataTransfer.items.add(file);
  return dataTransfer;
}

describe('UploadArea presentation', () => {
  const file = new File(['test'], 'sample.dat');
  const big = new File(['too large'], 'large.dat');

  it('renders the default picker without a built-in format or size restriction', () => {
    const fixture = TestBed.createComponent(UploadArea);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('.title')?.textContent?.trim()).toBe('Drop a file here');
    expect(host.querySelector('.hint')?.textContent?.trim()).toBe('');
    const picker = host.querySelector('input')!;
    const click = vi.spyOn(picker, 'click').mockImplementation(() => {});
    host.querySelector('button')!.click();
    expect(click).toHaveBeenCalledOnce();
    expect(picker.accept).toBe('');
    expect(picker.multiple).toBe(false);
  });

  for (const source of ['drop', 'browse']) {
    it(`validates size and extensions on ${source}, then clears errors on retry`, () => {
      const fixture = TestBed.createComponent(UploadArea);
      const host: HTMLElement = fixture.nativeElement;
      const selected = vi.fn();
      fixture.componentInstance.fileSelected.subscribe(selected);
      fixture.componentRef.setInput('accept', '.DAT');
      fixture.componentRef.setInput('maxFileSize', file.size);
      fixture.componentRef.setInput('multiple', true);
      fixture.detectChanges();
      const submit = (...files: File[]) => {
        const dataTransfer = transfer(...files);
        if (source === 'drop') {
          host.dispatchEvent(new DragEvent('drop', { dataTransfer }));
        } else {
          const picker = host.querySelector('input')!;
          picker.files = dataTransfer.files;
          picker.dispatchEvent(new Event('change'));
          expect(picker.value).toBe('');
        }
        fixture.detectChanges();
      };
      submit(new File(['x'], 'other.txt'));
      expect(host.dataset['state']).toBe('rejected');
      expect(host.textContent).toContain('File rejected');
      submit(big);
      expect(host.dataset['state']).toBe('too-large');
      expect(host.textContent).toContain('9 Bytes selected');
      expect(selected).not.toHaveBeenCalled();
      submit(big, file);
      expect(host.dataset['state']).toBe('idle');
      expect(selected).toHaveBeenCalledOnce();
      expect(selected.mock.calls[0][0].files).toEqual([file]);
      expect(Array.from(selected.mock.calls[0][0].fileList)).toEqual([file]);
    });
  }

  it('resets validation on changed limits and handles server errors without a known limit', () => {
    const fixture = TestBed.createComponent(UploadArea);
    const host: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('maxFileSize', file.size);
    fixture.detectChanges();
    host.dispatchEvent(new DragEvent('drop', { dataTransfer: transfer(big) }));
    fixture.detectChanges();
    expect(host.dataset['state']).toBe('too-large');
    fixture.componentRef.setInput('maxFileSize', 0);
    fixture.detectChanges();
    expect(host.dataset['state']).toBe('idle');
    fixture.componentRef.setInput('state', 'too-large');
    fixture.componentRef.setInput('size', big.size);
    fixture.detectChanges();
    expect(host.querySelector('.hint')?.textContent?.trim()).toBe('Choose a smaller file.');
  });

  it('keeps the preview when crossing children and restores it on drag leave', () => {
    const fixture = TestBed.createComponent(UploadArea);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    host.dispatchEvent(new DragEvent('dragenter', { dataTransfer: transfer(file) }));
    fixture.detectChanges();
    expect(host.textContent).toContain('Release to upload');
    host.dispatchEvent(new DragEvent('dragleave', { relatedTarget: host.querySelector('svg') }));
    expect(fixture.componentInstance.api.isDropActive).toBe(true);
    host.dispatchEvent(new DragEvent('dragleave'));
    fixture.detectChanges();
    expect(host.dataset['state']).toBe('idle');
  });

  it('blocks new files during progress and while disabled, and exposes cancellation', () => {
    const fixture = TestBed.createComponent(UploadArea);
    const host: HTMLElement = fixture.nativeElement;
    const cancel = vi.fn();
    const select = vi.fn();
    fixture.componentInstance.uploadCancel.subscribe(cancel);
    fixture.componentInstance.fileSelected.subscribe(select);
    fixture.componentRef.setInput('state', 'uploading');
    fixture.componentRef.setInput('progress', 42);
    fixture.componentRef.setInput('size', 10_000_000);
    fixture.detectChanges();
    expect(host.textContent).toContain('4.2 MB of 10 MB');
    expect(host.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('42');
    host.dispatchEvent(new DragEvent('drop', { dataTransfer: transfer(file) }));
    host.querySelector('button')!.click();
    expect(cancel).toHaveBeenCalledOnce();
    fixture.componentRef.setInput('progress', 115);
    fixture.detectChanges();
    expect(host.textContent).toContain('100%');
    fixture.componentRef.setInput('disabled', true);
    fixture.componentRef.setInput('state', 'idle');
    fixture.detectChanges();
    host.dispatchEvent(new DragEvent('dragenter', { dataTransfer: transfer(file) }));
    host.dispatchEvent(new DragEvent('drop', { dataTransfer: transfer(file) }));
    fixture.detectChanges();
    expect(host.dataset['state']).toBe('disabled');
    expect(host.querySelector('button')).toBeNull();
    expect(host.querySelector('input')!.disabled).toBe(true);
    expect(select).not.toHaveBeenCalled();
  });

  it('preserves custom slots and a single selection event with ngsUploadTrigger', () => {
    const fixture = TestBed.createComponent(CustomUpload);
    fixture.detectChanges();
    const [area, plain] = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('ngs-upload-area'));
    expect(plain.textContent?.trim()).toBe('Plain content');
    expect(area.textContent).toContain('Custom icon');
    expect(area.textContent).toContain('Custom browse');
    expect(area.querySelector('.upload-body')).toBeNull();
    const picker = area.querySelector('input')!;
    const click = vi.spyOn(picker, 'click').mockImplementation(() => {});
    area.querySelector('button')!.click();
    expect(click).toHaveBeenCalledOnce();
    const valid = transfer(new File(['img'], 'pic.png', { type: 'image/png' }));
    picker.files = valid.files;
    picker.dispatchEvent(new Event('change'));
    expect(fixture.componentInstance.selected).toHaveBeenCalledOnce();
    area.dispatchEvent(new DragEvent('dragenter', { dataTransfer: valid }));
    fixture.detectChanges();
    expect(area.textContent).toContain('Custom drop');
    area.dispatchEvent(new DragEvent('dragenter', { dataTransfer: transfer(new File(['abc'], 'f.txt', { type: 'text/plain' })) }));
    fixture.detectChanges();
    expect(area.textContent).toContain('Custom rejection');
    area.dispatchEvent(new DragEvent('drop', { dataTransfer: transfer(file) }));
    fixture.detectChanges();
    expect(area.textContent).toContain('Custom browse');
  });
});
