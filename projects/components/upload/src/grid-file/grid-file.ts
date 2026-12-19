import { booleanAttribute, ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, output } from '@angular/core';
import { ProgressBar } from '@ngstarter-ui/components/progress-bar';
import { FileActions } from '../file-actions/file-actions';
import { FileArtwork } from '../file-artwork/file-artwork';
import { FileStatus } from '../file-status/file-status';
import { fileProgress } from '../file-progress';
import { GRID_VIEW } from '../grid-view';
import { UploadFileAction, UploadFileSelectedEvent, UploadFileState } from '../types';

@Component({
  selector: 'ngs-grid-file',
  exportAs: 'ngsGridFile',
  imports: [FileActions, FileArtwork, FileStatus, ProgressBar],
  templateUrl: './grid-file.html',
  styleUrl: './grid-file.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs-grid-file not-prose',
    'role': 'listitem',
    '[attr.data-view]': 'layout()',
    '[attr.data-state]': 'state()',
    '[class.has-error]': "state() === 'error' || state() === 'rejected'",
    '[class.is-uploaded]': "state() === 'uploaded'"
  }
})
export class GridFile {
  readonly name = input.required<unknown>();
  readonly size = input<unknown>();
  readonly preview = input<string>();
  readonly progress = input(0, { transform: fileProgress });
  readonly progressingMessage = input<unknown>();
  readonly errorMessage = input<unknown>();
  readonly remainingTime = input<unknown>();
  readonly state = input<UploadFileState>('uploading');
  readonly showControls = input(true, { transform: booleanAttribute });
  readonly fileAction = output<UploadFileAction>();
  readonly fileSelected = output<UploadFileSelectedEvent>();

  private readonly view = inject(GRID_VIEW, { optional: true });
  protected readonly layout = computed(() => this.view?.() ?? 'gallery');
  protected readonly hasProgress = computed(() => this.state() === 'uploading' || this.state() === 'paused');
  protected readonly thumbnail = linkedSignal(() => this.preview());
}
