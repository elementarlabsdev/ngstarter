import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { UploadFileState } from '../types';

@Component({
  selector: 'ngs-file-artwork',
  templateUrl: './file-artwork.html',
  styleUrl: './file-artwork.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-state]': 'state()', 'aria-hidden': 'true' }
})
export class FileArtwork {
  readonly custom = input(false);
  readonly state = input.required<UploadFileState>();
  protected readonly hasBadge = computed(() => ['uploading', 'paused', 'uploaded', 'error', 'rejected'].includes(this.state()));
}
