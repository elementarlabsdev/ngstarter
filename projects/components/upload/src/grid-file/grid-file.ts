import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FileStatus } from '../file-status/file-status';
import { fileProgress } from '../file-progress';
import { UploadFileState } from '../types';
import { Gauge } from '@ngstarter-ui/components/gauge';

@Component({
  selector: 'ngs-grid-file',
  exportAs: 'ngsGridFile',
  imports: [
    FileStatus,
    Gauge
  ],
  templateUrl: './grid-file.html',
  styleUrl: './grid-file.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs-grid-file not-prose',
    '[class.has-error]': "state() === 'error' || state() === 'rejected'",
    '[class.is-uploaded]': "state() === 'uploaded'"
  }
})
export class GridFile {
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
