import { ChangeDetectionStrategy, Component, effect, signal, ElementRef, viewChild } from '@angular/core';
import { CdkDrag } from '@angular/cdk/drag-drop';
import { Card, CardHeader, CardTitle, CardContent } from '@ngstarter-ui/components/card';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';
import { VideoPlayer } from '@ngstarter-ui/components/video-player';
import { Crop } from '@ngstarter-ui/components/crop';
import { Segmented, SegmentedButton } from '@ngstarter-ui/components/segmented';
import {
  ComparisonSlider,
  ComparisonSliderBeforeImageDirective,
  ComparisonSliderAfterImageDirective,
} from '@ngstarter-ui/components/comparison-slider';
import {
  Carousel,
  CarouselCard,
  CarouselPreviousDirective,
  CarouselNextDirective,
} from '@ngstarter-ui/components/carousel';
import { ImagePlaceholder } from '@ngstarter-ui/components/image-placeholder';
import {
  ImageViewerDirective,
  ImageViewerPictureDirective,
} from '@ngstarter-ui/components/image-viewer';

@Component({
  selector: 'app-aero-media',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CdkDrag,
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    Button,
    Icon,
    VideoPlayer,
    Crop,
    Segmented,
    SegmentedButton,
    ComparisonSlider,
    ComparisonSliderBeforeImageDirective,
    ComparisonSliderAfterImageDirective,
    Carousel,
    CarouselCard,
    CarouselPreviousDirective,
    CarouselNextDirective,
    ImagePlaceholder,
    ImageViewerDirective,
    ImageViewerPictureDirective,
  ],
  templateUrl: './aero-media.html',
  styleUrl: './aero-media.scss',
})
export class AeroMedia {
  readonly initialSlide = 1;
  readonly slide = signal(this.initialSlide);
  readonly photos = [
    'image/image.jpg',
    'image-viewer/1.jpg',
    'chairs.jpg',
    'chairs2.jpg',
    'thumbnail-maker/photo1.jpeg',
  ];
  readonly preview = signal('');
  readonly zoom = signal(1);
  readonly cropSource = signal('assets/thumbnail-maker/photo1.jpeg');

  readonly pan = viewChild(CdkDrag);

  selectSlide(index: number) {
    if (this.slide() === index) return;
    this.slide.set(index);
    this.openImage();
  }

  centerImage() {
    if (!this.preview()) this.openImage();
    this.pan()?.reset();
  }

  openImage() {
    this.pan()?.reset();
    this.preview.set('assets/' + this.photos[this.slide()]);
    this.zoom.set(1);
  }

  changeZoom(delta: number) {
    if (!this.preview()) this.openImage();
    this.zoom.update(scale => Math.min(3, Math.max(0.5, scale + delta)));
  }

  cropImage() {
    if (!this.preview()) this.openImage();
    this.result.set('');
    this.rotate.set(false);
    this.cropSource.set(this.preview());
  }

  readonly rotate = signal(false);
  readonly result = signal('');
  readonly ratio = signal('1:1');
  readonly tool = viewChild(Crop);
  readonly host = viewChild('tool', { read: ElementRef });
  width = 0;
  height = 0;

  constructor() {
    effect((onCleanup) => {
      const host = this.host()?.nativeElement;
      if (!host || typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.resize());
      observer.observe(host);
      onCleanup(() => observer.disconnect());
    });
  }

  resize(ratio = this.ratio()) {
    const el = this.host()?.nativeElement;
    if (!el || !el.offsetWidth) return;
    const [w, h] = ratio.split(':').map(Number);
    const { width, height } = el.getBoundingClientRect();
    const scale = Math.min(width / w, height / h);
    const left = (width - w * scale) / 2;
    const top = (height - h * scale) / 2;
    this.tool()?.selection.set({ top, left, bottom: top, right: left });
  }
  apply() {
    const el = this.host()?.nativeElement;
    const box = this.tool()?.selection();
    if (!el || !box) {
      this.result.set('');
      return;
    }
    const { width, height } = el.getBoundingClientRect();
    this.width = width;
    this.height = height;
    this.result.set(
      [
        box.left,
        box.top,
        this.width - box.left - box.right,
        this.height - box.top - box.bottom,
      ].join(' '),
    );
  }
}
