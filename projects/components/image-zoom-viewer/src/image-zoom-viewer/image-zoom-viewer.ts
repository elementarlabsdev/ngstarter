import {
  Component,
  contentChild,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  OnDestroy,
  signal,
  TemplateRef,
  untracked,
  viewChild,
  ViewContainerRef,
  ChangeDetectionStrategy
} from '@angular/core';
import { fromEvent, Subscription } from 'rxjs';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ImageZoomViewerStyle
} from '../image-zoom-viewer-style/image-zoom-viewer-style';
import { ImageZoomViewerImage } from '../image-zoom-viewer-image';

@Component({
  selector: 'ngs-image-zoom-viewer',
  exportAs: 'ngsImageZoomViewer',
  templateUrl: './image-zoom-viewer.html',
  styleUrl: './image-zoom-viewer.scss',
  imports: [
    ImageZoomViewerStyle,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    'class': 'ngs-image-zoom-viewer',
    'tabindex': '0',
    'role': 'button',
    '[attr.aria-expanded]': 'isZoomed()',
    '[attr.aria-label]': "imageAlt() || 'Zoom image'",
    '(keydown)': 'onKey($event)',
  }
})
export class ImageZoomViewer implements OnDestroy {
  private overlay = inject(Overlay);
  private viewContainerRef = inject(ViewContainerRef);
  private destroyRef = inject(DestroyRef);

  readonly contentImageRef = contentChild.required(ImageZoomViewerImage, { read: ElementRef<HTMLImageElement> });
  readonly zoomedTemplate = viewChild.required<TemplateRef<any>>('zoomedTemplate');

  readonly isZoomed = signal(false);
  readonly imageSrc = signal('');
  readonly imageAlt = signal('');
  readonly imageRect = signal<DOMRect | undefined>(undefined);
  readonly zoomedTransform = signal('translate(0, 0) scale(1)');

  private overlayRef: OverlayRef | null = null;
  private resizeSubscription?: Subscription;
  private closeTimer?: ReturnType<typeof setTimeout>;
  private animationFrame?: number;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    // Update image source when content changes or initial load
    effect(() => {
      const img = this.getImageElement();
      if (img) {
        untracked(() => {
          this.imageSrc.set(img.src);
          this.imageAlt.set(img.alt);
        });
      }
    });
  }

  ngOnDestroy() {
    clearTimeout(this.closeTimer);
    this.cleanupListeners();
    this.overlayRef?.dispose();
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.repeat || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    this.toggleZoom();
  }

  toggleZoom() {
    if (this.isZoomed()) {
      this.closeZoom();
    } else {
      this.openZoom();
    }
  }

  openZoom() {
    if (this.overlayRef) return;
    const img = this.getImageElement();
    const template = this.zoomedTemplate();
    this.imageSrc.set(img.src);
    this.imageAlt.set(img.alt);
    const rect = img.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.imageRect.set(rect);
    this.isZoomed.set(true);

    this.overlayRef = this.overlay.create({
      hasBackdrop: true,
      backdropClass: 'ngs-image-zoom-backdrop',
      scrollStrategy: this.overlay.scrollStrategies.block(),
      positionStrategy: this.overlay.position().global().centerHorizontally().centerVertically()
    });

    this.overlayRef
      .backdropClick()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.closeZoom());
    this.overlayRef
      .keydownEvents()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(event => {
        if (event.key === 'Escape') {
          this.closeZoom();
        }
      });

    const portal = new TemplatePortal(template, this.viewContainerRef);
    this.overlayRef.attach(portal);

    // Use requestAnimationFrame to ensure the cloned image is rendered before animating
    this.animationFrame = requestAnimationFrame(() => {
      this.calculateZoom();
    });

    this.resizeSubscription = fromEvent(window, 'resize')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const rect = this.getImageElement().getBoundingClientRect();
        if (!rect.width || !rect.height) {
          this.closeZoom();
          return;
        }
        this.imageRect.set(rect);
        this.calculateZoom();
      });
  }

  closeZoom() {
    if (!this.overlayRef || this.closeTimer !== undefined) {
      return;
    }

    this.cleanupListeners();
    const backdrop = this.overlayRef.backdropElement;
    if (backdrop) {
      backdrop.classList.add('is-closing');
      backdrop.classList.remove('cdk-overlay-backdrop-showing');
    }

    this.zoomedTransform.set('translate(0, 0) scale(1)');

    // Wait for transition to finish before hiding the overlay and cloned image
    this.closeTimer = setTimeout(() => {
      this.closeTimer = undefined;
      this.isZoomed.set(false);
      if (this.overlayRef) {
        this.overlayRef.dispose();
        this.overlayRef = null;
      }
      this.host.nativeElement.focus({ preventScroll: true });
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 250);
  }

  private calculateZoom() {
    const rect = this.imageRect();

    if (!rect) {
      return;
    }

    const vWidth = window.innerWidth;
    const vHeight = window.innerHeight;

    const scaleX = vWidth / rect.width;
    const scaleY = vHeight / rect.height;
    const scale = Math.min(scaleX, scaleY) * 0.9; // 90% of viewport

    const translateX = (vWidth / 2) - (rect.left + rect.width / 2);
    const translateY = (vHeight / 2) - (rect.top + rect.height / 2);

    this.zoomedTransform.set(`translate(${translateX}px, ${translateY}px) scale(${scale})`);
  }

  private getImageElement(): HTMLImageElement {
    return this.contentImageRef().nativeElement;
  }

  private cleanupListeners() {
    if (this.animationFrame !== undefined) cancelAnimationFrame(this.animationFrame);
    if (this.resizeSubscription) {
      this.resizeSubscription.unsubscribe();
      this.resizeSubscription = undefined;
    }
  }
}
