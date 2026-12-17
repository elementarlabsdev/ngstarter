import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Button } from '@ngstarter-ui/components/button';
import { Dialog } from '@ngstarter-ui/components/dialog';
import { BasicDialog } from '../basic/basic.dialog';

@Component({
  selector: 'app-dialog-sizing-example',
  imports: [Button],
  templateUrl: './dialog-sizing-example.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './dialog-sizing-example.scss',
})
export class DialogSizingExample {
  constructor(public dialog: Dialog) {}

  openDialogWithHeight(): void {
    this.dialog.open(BasicDialog, {
      showCloseButton: true,
      autoFocus: 'input',
      height: '400px',
      width: '400px',
      minWidth: '400px',
      data: { name: 'Fixed Height', animal: 'Cat' },
    });
  }

  openDialogWithMinHeight(): void {
    this.dialog.open(BasicDialog, {
      showCloseButton: true,
      autoFocus: 'input',
      minHeight: '600px',
      width: '700px',
      maxWidth: '700px',
      minWidth: '400px',
      data: { name: 'Min Height', animal: 'Dog' },
    });
  }
}
