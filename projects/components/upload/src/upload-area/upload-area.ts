import {
  booleanAttribute, ChangeDetectionStrategy, Component, computed, contentChild, ElementRef, input,
  linkedSignal, numberAttribute, output, viewChild
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Button } from '@ngstarter-ui/components/button';
import { FormatFileSizePipe } from '@ngstarter-ui/components/core';
import { ProgressBar } from '@ngstarter-ui/components/progress-bar';
import { UploadAreaMainStateDirective } from '../upload-area-main-state.directive';
import { fileProgress } from '../file-progress';
import { UploadAreaState, UploadFileSelectedEvent } from '../types';

@Component({
  selector: 'ngs-upload-area',
  exportAs: 'ngsUploadArea',
  templateUrl: './upload-area.html',
  styleUrl: './upload-area.scss',
  imports: [Button, FormatFileSizePipe, NgTemplateOutlet, ProgressBar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs-upload-area',
    '[attr.data-state]': 'displayState()',
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-busy]': 'displayState() === "uploading" || null',
    '[class.is-drop-active]': 'displayState() === "drag"',
    '[class.is-drop-invalid]': 'invalid()',
    '[class.is-allow-hover]': 'allowHover()',
    '(dragover)': '$event.preventDefault()',
    '(dragenter)': 'handleDragEnter($event)',
    '(dragleave)': 'handleDragLeave($event)',
    '(dragend)': 'drag.set(null)',
    '(drop)': 'handleDrop($event)'
  }
})
export class UploadArea {
  readonly accept = input<string>();
  readonly allowHover = input(true, { transform: booleanAttribute });
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly state = input<UploadAreaState>('idle');
  readonly maxFileSize = input<number, unknown>(0, { transform: numberAttribute });
  readonly size = input<number, unknown>(0, { transform: numberAttribute });
  readonly progress = input(0, { transform: fileProgress });

  readonly fileSelected = output<UploadFileSelectedEvent>();
  readonly uploadCancel = output<void>();

  private readonly picker = viewChild.required<ElementRef<HTMLInputElement>>('picker');
  protected readonly blocked = computed(() => this.disabled() || this.state() === 'uploading');
  private readonly customMain = contentChild(UploadAreaMainStateDirective);
  protected readonly drag = linkedSignal({
    source: this.blocked,
    computation: (): 'drag' | 'rejected' | null => null
  });
  private readonly rejection = linkedSignal({
    source: () => [this.state(), this.accept(), this.maxFileSize()],
    computation: (): { state: 'rejected' | 'too-large'; size: number } | null => null
  });
  protected readonly displayState = computed(() => {
    if (this.disabled()) return 'disabled';
    if (this.state() === 'uploading') return 'uploading';
    return this.drag() ?? this.rejection()?.state ?? this.state();
  });
  protected readonly invalid = computed(() => ['rejected', 'too-large'].includes(this.displayState()));
  protected readonly selectedBytes = computed(() => this.rejection()?.size ?? this.size());
  protected readonly uploadedBytes = computed(() => Math.round(this.size() * this.progress() / 100));
  private readonly acceptedTypes = computed(() =>
    (this.accept() ?? '').toLowerCase().split(',').map(type => type.trim()).filter(Boolean)
  );

  get api() {
    return { isDropActive: this.displayState() === 'drag' };
  }

  openPicker(): void {
    if (!this.blocked()) this.picker().nativeElement.click();
  }

  protected handleDragEnter(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.blocked() || !event.dataTransfer) return;
    const files = Array.from(event.dataTransfer.items).filter(item => item.kind === 'file');
    if (!files.length) return;
    // The browser may withhold names and MIME types until drop.
    this.drag.set(files.some(item => !item.type || this.accepts(item.type)) ? 'drag' : 'rejected');
  }

  protected handleDragLeave(event: DragEvent): void {
    const { currentTarget, relatedTarget } = event;
    if (currentTarget instanceof Node && relatedTarget instanceof Node && currentTarget.contains(relatedTarget)) return;
    this.drag.set(null);
  }

  protected handleDrop(event: DragEvent): void {
    event.preventDefault();
    this.drag.set(null);
    this.selectFiles(event, event.dataTransfer?.files);
  }

  protected handlePick(event: Event, picker: HTMLInputElement): void {
    this.selectFiles(event, picker.files);
    picker.value = '';
  }

  private selectFiles(event: Event, source?: FileList | null): void {
    if (this.blocked() || !source?.length) return;
    const accepted = Array.from(source).filter(file => this.accepts(file.type, file.name));
    const limit = this.maxFileSize();
    const valid = limit > 0 ? accepted.filter(file => file.size <= limit) : accepted;
    const multiple = this.multiple();
    const files = multiple ? valid : valid.slice(0, 1);
    if (!files.length) {
      // Projected main content can own the only retry button. Restore it after a failed drop.
      if (!this.customMain()) {
        this.rejection.set({ state: accepted.length ? 'too-large' : 'rejected', size: accepted[0]?.size ?? 0 });
      }
      return;
    }

    this.rejection.set(null);
    let fileList = source;
    if (files.length !== source.length) {
      const transfer = new DataTransfer();
      for (const file of files) transfer.items.add(file);
      fileList = transfer.files;
    }
    this.fileSelected.emit({ multiple, fileList, event, files });
  }

  private accepts(type: string, name?: string): boolean {
    const mime = type.toLowerCase();
    return !this.acceptedTypes().length || this.acceptedTypes().some(mask => {
      if (mask === '*' || mask === '*/*') return true;
      if (mask.startsWith('.')) return name === undefined || name.toLowerCase().endsWith(mask);
      return mask.endsWith('/*') ? mime.startsWith(mask.slice(0, -1)) : mime === mask;
    });
  }
}
