import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import {
  UploadAllowedTypes,
  UploadArea,
  UploadAreaDropStateDirective,
  UploadAreaInvalidStateDirective,
  UploadAreaMainStateDirective,
  UploadContainer,
  UploadFileSelectedEvent,
  UploadMaxFileSize,
  UploadTriggerDirective
} from '@ngstarter-ui/components/upload';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';

@Component({
  selector: 'app-upload-area-example',
  imports: [
    Button,
    UploadArea,
    Icon,
    UploadTriggerDirective,
    UploadAllowedTypes,
    UploadMaxFileSize,
    UploadContainer,
    UploadAreaMainStateDirective,
    UploadAreaDropStateDirective,
    UploadAreaInvalidStateDirective
  ],
  templateUrl: './upload-area-example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './upload-area-example.scss'
})
export class UploadAreaExample {
  readonly message = signal('No image selected');

  onFileSelected(event: UploadFileSelectedEvent): void {
    const [file] = event.files;
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.message.set('Choose an image file.');
    } else if (file.size > 2_000_000) {
      this.message.set('Image exceeds the 2 MB limit.');
    } else {
      this.message.set(file.name);
    }
  }
}
