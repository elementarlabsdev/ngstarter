import {
  afterRenderEffect, ChangeDetectionStrategy, Component, computed, contentChild, ElementRef, inject,
  input, numberAttribute, output, signal,
} from '@angular/core';
import { ImageResizeHandlerDirective } from '../image-resize-handler.directive';
import { ImageResizedEvent } from '../types';
import { ImageResizerImageDirective } from '../image-resizer-image.directive';

@Component({
  selector: 'ngs-image-resizer',
  exportAs: 'ngsImageResizer',
  imports: [
    ImageResizeHandlerDirective
  ],
  templateUrl: './image-resizer.html',
  styleUrl: './image-resizer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs-image-resizer',
    '[style.max-width]': 'widthLimit()',
  }
})
export class ImageResizer {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly containerWidth = signal(0);
  private readonly initialWidth = signal(0);
  protected readonly currentWidth = signal(0);
  readonly imageRef = contentChild.required(ImageResizerImageDirective);

  readonly imageMaxWidth = input<number | null, unknown>(null, { transform: value => numberAttribute(value, 0) });
  readonly imageMinWidth = input(100, { transform: numberAttribute });
  readonly imageResized = output<ImageResizedEvent>();

  protected readonly widthLimit = computed(() => {
    const limit = this.imageMaxWidth();
    return limit && limit > 0 ? `min(100%, ${limit}px)` : null;
  });
  protected readonly maxWidth = computed(() => {
    const requested = this.imageMaxWidth();
    const limit = requested && requested > 0 ? requested : this.initialWidth();
    return Math.min(this.containerWidth(), limit);
  });
  protected readonly minWidth = computed(() => Math.min(this.imageMinWidth(), this.maxWidth()));

  constructor() {
    afterRenderEffect(onCleanup => {
      const image = this.imageRef().elementRef.nativeElement;
      const parent = this.host.nativeElement.parentElement;
      if (!parent) return;

      const loaded = () => this.initialWidth.set(image.getBoundingClientRect().width);
      if (image.complete) loaded();
      image.addEventListener('load', loaded);
      const observer = new ResizeObserver(entries => {
        for (const entry of entries) {
          if (entry.target === parent) this.containerWidth.set(entry.contentRect.width);
          if (entry.target === image) {
            const width = entry.contentRect.width;
            this.currentWidth.set(Math.round(width));
            // The image may finish loading inside a hidden tab.
            if (image.complete && !this.initialWidth() && width) this.initialWidth.set(width);
          }
        }
      });
      observer.observe(parent);
      observer.observe(image);
      onCleanup(() => {
        observer.disconnect();
        image.removeEventListener('load', loaded);
      });
    });
  }

  onDimensionsChanged() {
    const { width, height } = this.imageRef().elementRef.nativeElement.getBoundingClientRect();
    const { naturalWidth, naturalHeight } = this.imageRef().elementRef.nativeElement;
    this.imageResized.emit({
      width,
      height,
      naturalWidth,
      naturalHeight
    });
  }
}
