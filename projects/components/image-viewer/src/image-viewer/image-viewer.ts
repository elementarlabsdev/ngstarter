import { CdkTrapFocus } from '@angular/cdk/a11y';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject, signal, viewChild,
} from '@angular/core';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';
import { ProgressSpinner } from '@ngstarter-ui/components/spinner';
import { IMAGE_VIEWER_PICTURE_DATA, IMAGE_VIEWER_PICTURE_REF } from '../types';

@Component({
  selector: 'ngs-image-viewer',
  exportAs: 'ngsImageViewer',
  imports: [Button, CdkTrapFocus, Icon, ProgressSpinner, NgTemplateOutlet],
  templateUrl: './image-viewer.html',
  styleUrl: './image-viewer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs-image-viewer',
    '[class.loading]': 'loading',
    '[class.dragging]': 'dragging()',
    '[class.scaled]': 'scaled()',
  },
})
export class ImageViewer {
  readonly pictureRef = inject(IMAGE_VIEWER_PICTURE_REF);
  readonly data = inject(IMAGE_VIEWER_PICTURE_DATA);
  private readonly destroyRef = inject(DestroyRef);
  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');

  readonly hasTitle = computed(() => !!(this.data.title || this.data.titleTplRef));
  readonly hasAside = computed(() =>
    !!(this.data.caption || this.data.description || this.data.captionTplRef || this.data.descriptionTplRef),
  );
  protected readonly failed = signal(false);
  protected readonly dragging = signal(false);
  protected readonly maxZoom = signal(1);
  private readonly zoomed = signal(false);
  readonly scaled = computed(() => this.zoomed() && this.maxZoom() > 1);
  private readonly offset = signal({ x: 0, y: 0 });
  protected readonly transform = computed(() => {
    const { x, y } = this.offset();
    return `translate(${x}px, ${y}px) scale(${this.scaled() ? this.maxZoom() : 1})`;
  });

  loading = true;
  private image!: HTMLImageElement;
  private origin = { x: 0, y: 0 };

  onLoad(event: Event): void {
    this.loading = false;
    this.image = event.target as HTMLImageElement;
    const updateZoom = () => {
      const width = this.image.offsetWidth;
      this.maxZoom.set(width ? Math.max(1, this.image.naturalWidth / width) : 1);
      if (this.maxZoom() <= 1) this.zoomed.set(false);
      this.moveTo(this.offset().x, this.offset().y);
    };
    updateZoom();
    const observer = new ResizeObserver(updateZoom);
    observer.observe(this.viewport().nativeElement);
    this.destroyRef.onDestroy(() => observer.disconnect());
  }

  protected onError(): void {
    this.loading = false;
    this.failed.set(true);
  }

  onBackdropClick(): void {
    this.pictureRef.close();
  }

  toggleZoom(): void {
    if (this.maxZoom() <= 1) return;
    this.zoomed.update(value => !value);
    this.endPan();
    this.offset.set({ x: 0, y: 0 });
  }

  protected startPan(event: PointerEvent): void {
    if (!this.scaled() || !event.isPrimary || event.button !== 0) return;
    this.origin = { x: event.clientX - this.offset().x, y: event.clientY - this.offset().y };
    this.image.setPointerCapture(event.pointerId);
    this.dragging.set(true);
  }

  protected pan(event: PointerEvent): void {
    if (this.dragging() && event.isPrimary) {
      this.moveTo(event.clientX - this.origin.x, event.clientY - this.origin.y);
    }
  }

  protected endPan(): void {
    this.dragging.set(false);
  }

  private moveTo(x: number, y: number): void {
    const frame = this.viewport().nativeElement;
    const limit = (distance: number, excess: number) => {
      const edge = this.scaled() ? Math.max(0, excess / 2) : 0;
      return Math.min(edge, Math.max(-edge, distance));
    };
    this.offset.set({
      x: limit(x, this.image.naturalWidth - frame.clientWidth),
      y: limit(y, this.image.naturalHeight - frame.clientHeight),
    });
  }
}
