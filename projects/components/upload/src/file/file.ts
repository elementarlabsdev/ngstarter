import { booleanAttribute, ChangeDetectionStrategy, Component, contentChild, input, output } from '@angular/core';
import { FileActions } from '../file-actions/file-actions';
import { FileArtwork } from '../file-artwork/file-artwork';
import { FileIconDirective } from '../file-icon.directive';
import { FileStatus } from '../file-status/file-status';
import { fileProgress } from '../file-progress';
import { UploadFileAction, UploadFileSelectedEvent, UploadFileState } from '../types';

@Component({
  selector: 'ngs-file',
  exportAs: 'ngsFile',
  imports: [FileStatus, FileActions, FileArtwork],
  templateUrl: './file.html',
  styleUrl: './file.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs-file not-prose',
    'role': 'listitem',
    '[attr.data-state]': 'state()',
    '[class.has-error]': "state() === 'error' || state() === 'rejected'",
    '[class.is-uploaded]': "state() === 'uploaded'"
  }
})
export class File {
  readonly name = input.required<unknown>();
  readonly size = input<unknown>();
  readonly progress = input(0, { transform: fileProgress });
  readonly progressingMessage = input<unknown>();
  readonly errorMessage = input<unknown>();
  readonly remainingTime = input<unknown>();
  readonly state = input<UploadFileState>('uploading');
  readonly showControls = input(true, { transform: booleanAttribute });

  protected readonly customIcon = contentChild(FileIconDirective);
  readonly fileAction = output<UploadFileAction>();
  readonly fileSelected = output<UploadFileSelectedEvent>();
}
