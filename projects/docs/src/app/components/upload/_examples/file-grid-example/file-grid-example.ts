import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormatFileSizePipe } from '@ngstarter-ui/components/core';
import { FilesGrid, GridFile } from '@ngstarter-ui/components/upload';
import { ExampleUploadQueue } from '../example-upload-queue';

@Component({
  selector: 'app-file-grid-example',
  imports: [FilesGrid, GridFile, FormatFileSizePipe],
  templateUrl: './file-grid-example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './file-grid-example.scss'
})
export class FileGridExample extends ExampleUploadQueue {}
