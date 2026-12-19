import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormField, Label } from '@ngstarter-ui/components/form-field';
import { Option, Select } from '@ngstarter-ui/components/select';
import { UploadArea, UploadAreaState, UploadContainer, UploadFileSelectedEvent } from '@ngstarter-ui/components/upload';

@Component({
  selector: 'app-upload-area-example',
  imports: [FormField, Label, Option, Select, UploadArea, UploadContainer],
  templateUrl: './upload-area-example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './upload-area-example.scss'
})
export class UploadAreaExample {
  readonly preview = signal<UploadAreaState | 'disabled'>('idle');
  readonly state = computed(() => {
    const current = this.preview();
    return current === 'disabled' ? 'idle' : current;
  });
  readonly message = signal('');

  onFileSelected(event: UploadFileSelectedEvent): void {
    this.preview.set('idle');
    this.message.set(event.files.map(file => file.name).join(', '));
  }

  cancel(): void {
    this.preview.set('idle');
    this.message.set('Upload cancelled');
  }
}
