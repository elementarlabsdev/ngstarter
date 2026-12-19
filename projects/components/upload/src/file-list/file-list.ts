import { booleanAttribute, ChangeDetectionStrategy, Component, contentChildren, input, output } from '@angular/core';
import { FileHeader } from '../file-header/file-header';
import { File } from '../file/file';
import { UploadFileSelectedEvent } from '../types';

@Component({
  selector: 'ngs-file-list',
  exportAs: 'ngsFileList',
  imports: [FileHeader],
  templateUrl: './file-list.html',
  styleUrl: './file-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'class': 'ngs-file-list not-prose' }
})
export class FileList {
  readonly showHeader = input(true, { transform: booleanAttribute });
  readonly fileSelected = output<UploadFileSelectedEvent>();
  protected readonly files = contentChildren(File);
}
