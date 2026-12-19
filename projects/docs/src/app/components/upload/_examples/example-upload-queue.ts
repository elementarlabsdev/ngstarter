import { effect, signal } from '@angular/core';
import { UploadFileAction, UploadFileSelectedEvent, UploadFileState } from '@ngstarter-ui/components/upload';

interface ExampleFile {
  id: number;
  name: string;
  state: UploadFileState;
  size: number;
  preview?: string;
  progress?: number;
  errorMessage?: string;
  simulate?: boolean;
}

export class ExampleUploadQueue {
  readonly files = signal<ExampleFile[]>([
    { id: 1, preview: 'assets/upload/brief.svg', name: 'Project brief', state: 'ready', size: 2_400_000 },
    { id: 2, preview: 'assets/upload/assets.svg', name: 'Workspace assets', state: 'uploading', size: 10_000_000, progress: 42 },
    { id: 3, preview: 'assets/upload/notes.svg', name: 'Meeting notes', state: 'uploaded', size: 840_000 },
    { id: 4, preview: 'assets/upload/budget.svg', name: 'Budget overview', state: 'error', size: 1_800_000 },
    { id: 5, preview: 'assets/upload/review.svg', name: 'Design review', state: 'paused', size: 6_500_000, progress: 64 },
    { id: 6, preview: 'assets/upload/archive.svg', name: 'Research archive', state: 'rejected', size: 14_000_000, errorMessage: 'Size limit exceeded' }
  ]);
  private nextId = 7;

  constructor() {
    // Keep the six initial examples visible until a transfer is started or resumed.
    effect(onCleanup => {
      if (!this.files().some(file => file.simulate)) return;
      const timer = setTimeout(() => {
        this.files.update(files => files.map(file => {
          if (!file.simulate) return file;
          const progress = Math.min((file.progress ?? 0) + 3, 100);
          return progress === 100
            ? { ...file, progress, state: 'uploaded', simulate: false }
            : { ...file, progress };
        }));
      }, 400);
      onCleanup(() => clearTimeout(timer));
    });
  }

  secondsLeft(progress = 0): string {
    return Math.ceil((100 - progress) / 7.5) + 's left';
  }

  select(event: UploadFileSelectedEvent, replace?: ExampleFile): void {
    const added = event.files.map(({ name, size }) => ({ id: this.nextId++, name, size, state: 'ready' }));
    if (!added.length) return;
    this.files.update(files => replace
      ? files.map(file => file.id === replace.id ? added[0] : file)
      : [...files, ...added]);
  }

  handleAction(file: ExampleFile, action: UploadFileAction): void {
    if (action === 'remove') {
      this.files.update(files => files.filter(item => item.id !== file.id));
      return;
    }
    const paused = action === 'pause';
    this.files.update(files => files.map(item => item.id === file.id
      ? { ...item, state: paused ? 'paused' : 'uploading', simulate: !paused }
      : item));
  }
}
