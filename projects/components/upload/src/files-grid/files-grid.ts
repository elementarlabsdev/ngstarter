import { booleanAttribute, ChangeDetectionStrategy, Component, contentChildren, inject, input, model, output } from '@angular/core';
import { Segmented, SegmentedButton, SegmentedIconDirective } from '@ngstarter-ui/components/segmented';
import { FileHeader } from '../file-header/file-header';
import { GridFile } from '../grid-file/grid-file';
import { GRID_VIEW } from '../grid-view';
import { FilesGridView, UploadFileSelectedEvent } from '../types';

@Component({
  selector: 'ngs-files-grid',
  exportAs: 'ngsFilesGrid',
  imports: [FileHeader, Segmented, SegmentedButton, SegmentedIconDirective],
  providers: [{ provide: GRID_VIEW, useFactory: () => inject(FilesGrid).view }],
  templateUrl: './files-grid.html',
  styleUrl: './files-grid.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs-files-grid not-prose',
    '[attr.data-view]': 'view()'
  }
})
export class FilesGrid {
  readonly view = model<FilesGridView>('gallery');
  readonly showHeader = input(true, { transform: booleanAttribute });
  readonly showViewSwitcher = input(true, { transform: booleanAttribute });
  readonly fileSelected = output<UploadFileSelectedEvent>();
  protected readonly files = contentChildren(GridFile);
}
