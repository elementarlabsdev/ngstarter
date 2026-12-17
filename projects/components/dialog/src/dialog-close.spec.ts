import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { DialogClose } from './dialog-close';
import { DialogRef } from './dialog-ref';
import { Dialog } from './dialog.service';

@Component({
  imports: [DialogClose],
  template: '<button [ngs-dialog-close]="result()">Cancel</button>',
})
class CloseExample {
  readonly result = signal<unknown>(undefined);
}

describe('DialogClose', () => {
  it.each([false, 0, '', true])('keeps the explicit close result %j', (value) => {
    const close = vi.fn();
    const ref = {};
    TestBed.configureTestingModule({
      imports: [CloseExample],
      providers: [
        { provide: Dialog, useValue: { close } },
        { provide: DialogRef, useValue: ref },
      ],
    });
    const fixture = TestBed.createComponent(CloseExample);
    fixture.componentInstance.result.set(value);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button').click();
    expect(close).toHaveBeenCalledWith(ref, value);
  });
});
