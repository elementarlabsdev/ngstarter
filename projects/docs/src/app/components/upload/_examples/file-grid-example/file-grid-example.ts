import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';
import { FilesGrid, GridFile, GridFileControlDirective, FileIconDirective, UploadFileState } from '@ngstarter-ui/components/upload';

interface ExampleFile {
  name: string;
  state: UploadFileState;
  preview: string;
  progress?: number;
  size?: string;
  errorMessage?: string;
}

@Component({
  selector: 'app-file-grid-example',
  imports: [FilesGrid, GridFile, GridFileControlDirective, FileIconDirective, Icon, Button],
  templateUrl: './file-grid-example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './file-grid-example.scss'
})
export class FileGridExample {
  readonly files = signal<ExampleFile[]>([
    { name: 'Brief.pdf', state: 'ready', size: '2.4 MB', preview: 'chairs.jpg' },
    { name: 'Cover.jpg', state: 'uploading', progress: 42, preview: 'image/image.jpg' },
    { name: 'Copy.docx', state: 'uploaded', preview: 'thumbnail-maker/photo1.jpeg' },
    { name: 'Report.pdf', state: 'error', preview: 'image-viewer/1-thumb.jpg' },
    { name: 'Banner.jpg', state: 'paused', progress: 42, preview: 'chairs2.jpg' },
    { name: 'Archive.zip', state: 'rejected', errorMessage: 'Size limit exceeded', preview: 'shibainu.png' }
  ]);

  toggle(file: ExampleFile): void {
    this.files.update(files => files.map(item => item === file
      ? { ...item, state: item.state === 'uploading' ? 'paused' : 'uploading' }
      : item));
  }

  remove(file: ExampleFile): void {
    this.files.update(files => files.filter(item => item !== file));
  }
}
