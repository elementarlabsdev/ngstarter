import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Icon } from '@ngstarter-ui/components/icon';
import { File, FileControl, FileList, FileIconDirective, UploadFileState } from '@ngstarter-ui/components/upload';

interface ExampleFile {
  name: string;
  state: UploadFileState;
  icon: string;
  progress?: number;
  size?: string;
  errorMessage?: string;
}

@Component({
  selector: 'app-file-list-example',
  imports: [File, FileControl, FileList, FileIconDirective, Icon],
  templateUrl: './file-list-example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './file-list-example.scss'
})
export class FileListExample {
  readonly files = signal<ExampleFile[]>([
    { name: 'Brief.pdf', state: 'ready', size: '2.4 MB', icon: 'fluent:document-pdf-24-regular' },
    { name: 'Cover.jpg', state: 'uploading', progress: 42, icon: 'lucide:image' },
    { name: 'Copy.docx', state: 'uploaded', icon: 'lucide:file' },
    { name: 'Report.pdf', state: 'error', icon: 'lucide:file-text' },
    { name: 'Banner.jpg', state: 'paused', progress: 42, icon: 'lucide:image' },
    { name: 'Archive.zip', state: 'rejected', errorMessage: 'Size limit exceeded', icon: 'lucide:file' }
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
