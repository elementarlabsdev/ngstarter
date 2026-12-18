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
