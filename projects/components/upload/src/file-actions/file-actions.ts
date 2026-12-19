import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Button } from '@ngstarter-ui/components/button';
import { FilesGridView, UploadFileAction, UploadFileSelectedEvent, UploadFileState } from '../types';
import { UploadTriggerDirective } from '../upload-trigger.directive';

@Component({
  selector: 'ngs-file-actions',
  imports: [Button, UploadTriggerDirective],
  templateUrl: './file-actions.html',
  styleUrl: './file-actions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-layout]': 'layout()' }
})
export class FileActions {
  readonly name = input.required<unknown>();
  readonly state = input.required<UploadFileState>();
  readonly layout = input<FilesGridView | 'list'>('list');
  readonly fileAction = output<UploadFileAction>();
  readonly fileSelected = output<UploadFileSelectedEvent>();

  protected readonly action = computed(() => {
    switch (this.state()) {
      case 'ready': return { id: 'upload', label: 'Upload' } as const;
      case 'uploading': return { id: 'pause', label: 'Pause' } as const;
      case 'paused': return { id: 'resume', label: 'Resume' } as const;
      case 'error': return { id: 'retry', label: 'Retry' } as const;
      default: return null;
    }
  });
}
