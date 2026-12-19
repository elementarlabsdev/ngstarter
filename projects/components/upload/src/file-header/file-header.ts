import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Button } from '@ngstarter-ui/components/button';
import { UploadFileSelectedEvent } from '../types';
import { UploadTriggerDirective } from '../upload-trigger.directive';

@Component({
  selector: 'ngs-file-header',
  imports: [Button, UploadTriggerDirective],
  templateUrl: './file-header.html',
  styleUrl: './file-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FileHeader {
  readonly count = input.required<number>();
  readonly fileSelected = output<UploadFileSelectedEvent>();
}
