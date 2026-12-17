import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  contentChildren,
  ElementRef, input,
  output, signal,
  viewChild,
  ChangeDetectionStrategy
} from '@angular/core';
import { CAROUSEL, CAROUSEL_CARD, CarouselApiInterface, CarouselCardInterface } from '../types';
import { DraggableCarouselDirective } from '../draggable-carousel.directive';

@Component({
  selector: 'ngs-carousel',
  exportAs: 'ngsCarousel',
  providers: [
    {
      provide: CAROUSEL,
      useExisting: Carousel
    }
  ],
  templateUrl: './carousel.html',
  styleUrl: './carousel.scss',
  hostDirectives: [],
  imports: [
    DraggableCarouselDirective
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    'class': 'ngs-carousel',
    '[class.fade]': 'fade()',
  }
})
export class Carousel {
  private _content = viewChild.required<ElementRef<HTMLElement>>('content');
  private _cards = contentChildren<CarouselCardInterface>(CAROUSEL_CARD);

  fade = input(false, {
    transform: booleanAttribute
  });
  readonly initialIndex = input(0);
  snapToCenter = input<boolean>(true);
  snapDebounceTime = input<number>(50);
  snapDuration = input<number>(300);
  resistanceFactor = input<number>(0.5);
  velocityThreshold = input<number>(0.5);
  visibilityDebounceTime = input<number>(100);
  stopPropagation = input(true, {
    transform: booleanAttribute
  });

  readonly indexChange = output<number>();

  protected _index = signal(0);

  private readonly atStart = signal(true);
  private readonly atEnd = signal(true);

  constructor() {
    afterRenderEffect({
      read: onCleanup => {
        const viewport = this._content().nativeElement;
        const observer = new ResizeObserver(() => this.updateEdges());
        observer.observe(viewport);
        for (const card of this._cards()) observer.observe(card.element);
        this.updateEdges();
        onCleanup(() => observer.disconnect());
      },
    });
  }

  protected updateEdges(): void {
    const viewport = this._content().nativeElement;
    const offset = Math.abs(viewport.scrollLeft);
    this.atStart.set(offset <= 1);
    this.atEnd.set(offset + viewport.clientWidth >= viewport.scrollWidth - 1);
  }

  get api(): CarouselApiInterface {
    return {
      isNextDisabled: this.atEnd,
      isPreviousDisabled: this.atStart,
      previous: () => this._previous(),
      next: () => this._next(),
      selectedIndex: () => this._index()
    }
  }

  protected onIndexChanged(index: number): void {
    if (this._index() === index) {
      return;
    }

    this._index.set(index);
    this.indexChange.emit(index);
  }

  private _previous(): void {
    const contentElement = this._content()?.nativeElement as HTMLElement;

    for (let index = this._cards().length - 1;  index >= 0; index--) {
      if (index >= this._index()) {
        continue;
      }

      const card = this._cards().at(index) as CarouselCardInterface;

      if (!this._visibleInParentViewport(contentElement, card.element)) {
        this._scrollToCard(card);
        break;
      }
    }
  }

  private _next(): void {
    const contentElement = this._content().nativeElement as HTMLElement;
    const notVisibleCard = this._cards().find(
      (card: CarouselCardInterface, index: number) =>
        !this._visibleInParentViewport(contentElement, card.element) && index > this._index()
    );

    if (notVisibleCard) {
      this._scrollToCard(notVisibleCard);
    }
  }

  private _scrollToCard(notVisibleCard: CarouselCardInterface): void {
    this._index.set(this._cards().findIndex(card => card === notVisibleCard));
    this.indexChange.emit(this._index());
    notVisibleCard.element.scrollIntoView({
      block: 'nearest',
      behavior: 'smooth',
      inline: 'center'
    });
  }

  private _visibleInParentViewport = (parent: HTMLElement, el: HTMLElement) => {
    const parentRect = parent.getBoundingClientRect();
    const elementRect = el.getBoundingClientRect();

    return (
      elementRect.right <= parentRect.right + 1 &&
      elementRect.left >= parentRect.left - 1
    );
  }
}
