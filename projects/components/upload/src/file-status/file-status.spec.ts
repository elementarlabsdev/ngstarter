import { TestBed } from '@angular/core/testing';
import { File } from '../file/file';
import { GridFile } from '../grid-file/grid-file';

describe.each([File, GridFile])('%s upload states', component => {
  it('retains progress on pause and clears it for terminal states', () => {
    const fixture = TestBed.createComponent<File | GridFile>(component);
    const host = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('name', 'Brief.pdf');
    fixture.componentRef.setInput('progress', 42);
    for (const [state, label] of [
      ['ready', 'Ready'], ['uploading', '42%'], ['paused', 'Paused'],
      ['error', 'Upload failed'], ['rejected', 'Rejected'], ['uploaded', 'Uploaded']
    ]) {
      fixture.componentRef.setInput('state', state);
      fixture.detectChanges();
      expect(host.textContent).toContain(label);
      const bar = host.querySelector('[role="progressbar"]');
      if (state === 'uploading' || state === 'paused') {
        expect(bar?.getAttribute('aria-valuenow')).toBe('42');
        expect(bar?.getAttribute('aria-label')).toBe('Brief.pdf');
      } else {
        expect(bar).toBeNull();
      }
    }
  });
});
