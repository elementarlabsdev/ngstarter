import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormatFileSizePipe } from '@ngstarter-ui/components/core';
import { File, FileList } from '@ngstarter-ui/components/upload';
import { ExampleUploadQueue } from '../example-upload-queue';

@Component({
  selector: 'app-file-list-example',
  imports: [File, FileList, FormatFileSizePipe],
  templateUrl: './file-list-example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './file-list-example.scss'
})
export class FileListExample extends ExampleUploadQueue {}
