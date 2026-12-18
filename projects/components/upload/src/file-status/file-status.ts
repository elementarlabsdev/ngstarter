import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UploadFileState } from '../types';

@Component({
  selector: 'ngs-file-status',
  templateUrl: './file-status.html',
  styleUrl: './file-status.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FileStatus {
  readonly name = input.required<unknown>();
  readonly size = input<unknown>();
  readonly state = input.required<UploadFileState>();
  readonly progress = input.required<number>();
  readonly progressingMessage = input<unknown>();
  readonly remainingTime = input<unknown>();
  readonly errorMessage = input<unknown>();
}
