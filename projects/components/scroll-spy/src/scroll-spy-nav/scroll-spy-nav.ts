import {
  AfterContentInit,
  signal,
  Component,
  DestroyRef,
  inject,
  NgZone,
  PLATFORM_ID,
  contentChildren,
  DOCUMENT,
  ChangeDetectionStrategy
} from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { debounceTime, fromEvent } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SCROLL_SPY_NAV } from '../types';
import { ScrollSpyOn } from '../scroll-spy-on/scroll-spy-on';
import { LAYOUT_CONTENT } from '@ngstarter-ui/components/layout';

@Component({
  selector: 'ngs-scroll-spy-nav,[ngs-scroll-spy-nav]',
  exportAs: 'ngsScrollSpyNav',
  templateUrl: './scroll-spy-nav.html',
  styleUrl: './scroll-spy-nav.scss',
  providers: [
    {
      provide: SCROLL_SPY_NAV,
      useExisting: ScrollSpyNav
    }
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    'class': 'ngs-scroll-spy-nav'
  }
})
export class ScrollSpyNav implements AfterContentInit {
  private document = inject(DOCUMENT);
  private platformId = inject(PLATFORM_ID);
  private zone = inject(NgZone);
  private destroyRef = inject(DestroyRef);
  private layoutBody = inject(LAYOUT_CONTENT, { optional: true });

  readonly _items = contentChildren(ScrollSpyOn);

  private threshold = 10;
  private readonly currentId = signal('');
  protected get _activeId(): string {
    return this.currentId();
  }
  protected set _activeId(id: string) {
    this.currentId.set(id);
  }
  private scrollContainer: HTMLElement;
  private isDocumentScrollContainer = false;

  ngAfterContentInit() {
    if (isPlatformServer(this.platformId)) {
      return;
    }

    this.scrollContainer = this._getScrollContainer();
    const scrollEventTarget = this._getScrollEventTarget();

    if (this.scrollContainer) {
      this.zone.runOutsideAngular(() => {
        fromEvent(scrollEventTarget, 'scroll')
          .pipe(
            debounceTime(35),
            takeUntilDestroyed(this.destroyRef)
          )
          .subscribe(() => {
            this._findActiveItem();
          })
        ;
      });
      const timer = setTimeout(() => this._findActiveItem(), 10);
      this.destroyRef.onDestroy(() => clearTimeout(timer));
    }
  }

  get activeId(): string {
    return this._activeId;
  }

  scrollTo(targetId: string) {
    if (!this.scrollContainer) {
      return;
    }

    const targetElement = this.document.getElementById(targetId);

    if (!targetElement) {
      return;
    }

    this._activeId = targetId;
    const targetTop = this._getTargetScrollTop(targetElement);

    this.scrollContainer.scroll({
      top: targetTop,
      left: 0,
      behavior: 'smooth'
    });
  }

  private _findActiveItem() {
    const { scrollTop, clientHeight, scrollHeight } = this.scrollContainer;
    const atEnd = scrollTop > 0 && scrollTop + clientHeight >= scrollHeight - 1;
    let activeId = '';
    let closestTop = -Infinity;
    for (const item of this._items()) {
      const target = this.document.getElementById(item.targetId());
      if (!target || !target.getClientRects().length) continue;

      const { top } = this._getTargetBounds(target);
      if ((atEnd || top <= this.threshold + 1) && top > closestTop) {
        closestTop = top;
        activeId = item.targetId();
      }
    }
    this._activeId = activeId;
  }

  private _getScrollContainer(): HTMLElement {
    if (this.layoutBody) {
      this.isDocumentScrollContainer = false;
      return this.layoutBody.scrollContainer();
    }

    this.isDocumentScrollContainer = true;
    return (this.document.scrollingElement as HTMLElement | null) ??
      this.document.documentElement ??
      this.document.body
    ;
  }

  private _getScrollEventTarget(): EventTarget {
    if (this.isDocumentScrollContainer) {
      return this.document.defaultView ?? this.document;
    }

    return this.scrollContainer;
  }

  private _getTargetScrollTop(targetElement: HTMLElement): number {
    const targetBounds = this._getTargetBounds(targetElement);
    return this.scrollContainer.scrollTop + targetBounds.top - this.threshold;
  }

  private _getTargetBounds(targetElement: HTMLElement): Pick<DOMRect, 'top' | 'bottom'> {
    const targetRect = targetElement.getBoundingClientRect();

    if (this.isDocumentScrollContainer) {
      return {
        top: targetRect.top,
        bottom: targetRect.bottom
      };
    }

    const containerRect = this.scrollContainer.getBoundingClientRect();

    return {
      top: targetRect.top - containerRect.top,
      bottom: targetRect.bottom - containerRect.top
    };
  }
}
