import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FileStatus } from '../file-status/file-status';
import { fileProgress } from '../file-progress';
import { UploadFileState } from '../types';

@Component({
  selector: 'ngs-file',
  exportAs: 'ngsFile',
  imports: [FileStatus],
  templateUrl: './file.html',
  styleUrl: './file.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs-file not-prose',
    '[class.has-error]': "state() === 'error' || state() === 'rejected'",
    '[class.is-uploaded]': "state() === 'uploaded'"
  }
})
export class File {
  name = input.required();
  size = input();
  progress = input(0, {
    transform: fileProgress
  });
  progressingMessage = input();
  errorMessage = input();
  remainingTime = input();
  state = input<UploadFileState>('uploading');
}
