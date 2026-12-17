import {
  booleanAttribute,
  DestroyRef,
  Directive, ElementRef,
  inject, Injector, input,
  numberAttribute, OnDestroy, output, signal, TemplateRef,
  ViewContainerRef
} from '@angular/core';
import {
  ConnectedPosition,
  FlexibleConnectedPositionStrategy, FlexibleConnectedPositionStrategyOrigin,
  Overlay,
  OverlayConfig,
  OverlayRef
} from '@angular/cdk/overlay';
import { fromEvent, Subject, takeUntil } from 'rxjs';
import { Directionality } from '@angular/cdk/bidi';
import { TemplatePortal } from '@angular/cdk/portal';
import { _getEventTarget } from '@angular/cdk/platform';
import { PopoverTrigger, PopoverPosition, POPOVER_TRIGGER, PopoverTriggerFor } from './types';
import { Popover } from './popover/popover';
import { PositionManager } from '@ngstarter-ui/components/overlay';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Directive({
  selector: '[ngsPopoverTriggerFor]',
  exportAs: 'ngsPopoverTriggerFor',
  host: {
    'class': 'ngs-popover-trigger-for',
    '[class.ngs-popover-trigger-for--is-open]': 'expanded()',
    '[attr.aria-expanded]': 'expanded()',
    '(click)': '_handleClick()',
    '(mouseenter)': '_handleMouseover()',
    '(mouseleave)': '_handleMouseout()'
  }
})
export class PopoverTriggerForDirective implements OnDestroy, PopoverTriggerFor {
  private _overlay = inject(Overlay);
  private _elementRef: ElementRef<HTMLElement> = inject(ElementRef);
  private _directionality = inject(Directionality, { optional: true });
  private _viewContainerRef = inject(ViewContainerRef);
  private _injector = inject(Injector);
  private _popoverPortal!: TemplatePortal;
  private _overlayRef: OverlayRef | null = null;
  private _destroyRef = inject(DestroyRef);
  private _openTimeout: any = null;
  private _closeTimeout: any = null;
  private _closeDelay = 500;

  popover = input.required<Popover | TemplateRef<any>>({
    alias: 'ngsPopoverTriggerFor'
  });
  popoverContext = input<any>(undefined, {
    alias: 'ngsPopoverContext'
  });
  trigger = input<PopoverTrigger>('click');
  position = input<PopoverPosition>('below-center');
  delay = input(500, {
    transform: numberAttribute
  });
  origin = input<FlexibleConnectedPositionStrategyOrigin>();
  closeOnOriginClick = input(false, {
    transform: booleanAttribute
  });
  closeOnOriginMouseLeave = input(false, {
    transform: booleanAttribute
  });
  hasBackdrop = input(false, {
    transform: booleanAttribute
  });

  readonly opened = output<void>();
  readonly closed = output<void>();

  private readonly _closed = new Subject<void>();
  protected readonly expanded = signal(false);

  constructor() {
    this._setType();
  }

  protected _handleClick() {
    if (this.trigger() !== 'click') {
      if (this.closeOnOriginClick()) {
        this.close();
      }

      return;
    }

    !this.isOpen() ? this.open() : this.close();
  }

  protected _handleMouseover() {
    clearTimeout(this._closeTimeout);
    if (!this.isOpen() && this.trigger() === 'hover') {
      this._openTimeout = setTimeout(() => {
        this.open();
      }, this.delay());
    }
  }

  protected _handleMouseout() {
    clearTimeout(this._openTimeout);
    if (!this.isOpen()) return;
    if (this.closeOnOriginMouseLeave()) {
      this.close();
    } else if (this.trigger() === 'hover') {
      this._scheduleClose();
    }
  }

  private _scheduleClose() {
    clearTimeout(this._closeTimeout);
    this._closeTimeout = setTimeout(() => this.close(), this._closeDelay);
  }

  ngOnDestroy() {
    this.close();
    this._closed.complete();
  }

  get api(): PopoverTriggerFor {
    return this;
  }

  isOpen() {
    return !!this._overlayRef?.hasAttached();
  }

  open() {
    if (!this.isOpen() && this.popover() != null) {
      const popover = this.popover();

      if (popover instanceof Popover) {
        popover._setContext(this.popoverContext());
      }

      this._overlayRef = this._overlay.create(this._getOverlayConfig());

      const strategy = this._overlayRef.getConfig().positionStrategy as FlexibleConnectedPositionStrategy;
      strategy.positionChanges
        .pipe(
          takeUntil(this._closed),
          takeUntilDestroyed(this._destroyRef)
        )
        .subscribe(change => {
          const panelClass = change.connectionPair.panelClass;
          if (panelClass && popover instanceof Popover) {
            popover._setPositionClasses(Array.isArray(panelClass) ? panelClass : [panelClass]);
          }
        });

      this._overlayRef.attach(this._getPopoverContentPortal());
      this.expanded.set(true);
      this._subscribeToPanelHover();
      this._subscribeToOutsideClicks();
      this._overlayRef.keydownEvents()
        .pipe(takeUntil(this._closed), takeUntilDestroyed(this._destroyRef))
        .subscribe(event => {
          if (event.key !== 'Escape' || event.defaultPrevented) return;
          event.preventDefault();
          const panel = this._overlayRef?.overlayElement;
          const restoreFocus = panel?.contains(panel.ownerDocument.activeElement);
          this.close();
          if (restoreFocus) this._elementRef.nativeElement.focus({ preventScroll: true });
        });
      this.opened.emit();
    }
  }

  close() {
    clearTimeout(this._closeTimeout);
    clearTimeout(this._openTimeout);
    const overlay = this._overlayRef;
    if (!overlay) return;
    this._overlayRef = null;
    this._closed.next();
    this.expanded.set(false);
    overlay.dispose();
    this.closed.emit();
  }

  private _subscribeToOutsideClicks() {
    if (this._overlayRef) {
      this._overlayRef
        .outsidePointerEvents()
        .pipe(takeUntil(this._closed), takeUntilDestroyed(this._destroyRef))
        .subscribe(event => {
          const target = _getEventTarget(event) as Element;
          const element = this._elementRef.nativeElement;

          if (this.closeOnOriginClick() && ((target === element) || element.contains(target))) {
            this.close();
            return;
          }

          if (target !== element && !element.contains(target)) {
            this.close();
          }
        });
    }
  }

  private _getPopoverContentPortal() {
    const injector = Injector.create({
      providers: [
        {
          provide: POPOVER_TRIGGER,
          useValue: this
        }
      ],
      parent: this._injector
    });

    const popover = this.popover();
    const templateRef = popover instanceof Popover ? popover.templateRef() : popover;
    const context = popover instanceof Popover ? null : this.popoverContext();

    this._popoverPortal = new TemplatePortal(
      templateRef,
      this._viewContainerRef,
      context,
      injector
    );
    return this._popoverPortal;
  }

  private _getOverlayConfig() {
    return new OverlayConfig({
      hasBackdrop: this.hasBackdrop(),
      backdropClass: 'ngs-popover-overlay-backdrop',
      positionStrategy: this._getOverlayPositionStrategy(),
      scrollStrategy: this._overlay.scrollStrategies.reposition(),
      direction: this._directionality || undefined,
    });
  }

  private _getOverlayPositionStrategy(): FlexibleConnectedPositionStrategy {
    const origin = (this.origin() ? this.origin() : this._elementRef) as FlexibleConnectedPositionStrategyOrigin;
    return this._overlay
      .position()
      .flexibleConnectedTo(origin)
      .setOrigin(origin)
      .withGrowAfterOpen()
      .withPositions(this._getOverlayPositions());
  }

  private _getOverlayPositions(): ConnectedPosition[] {
    return (new PositionManager()).build(this.position());
  }

  private _setType() {
    if (this.trigger() === 'hover') {
      return;
    }

    const element = this._elementRef.nativeElement;

    if (element.nodeName === 'BUTTON' && !element.getAttribute('type')) {
      // Prevents form submissions.
      element.setAttribute('type', 'button');
    }
  }

  private _subscribeToPanelHover() {
    if (this.trigger() !== 'hover' || !this._overlayRef) return;
    const panel = this._overlayRef.overlayElement;
    fromEvent(panel, 'mouseenter')
      .pipe(takeUntil(this._closed), takeUntilDestroyed(this._destroyRef))
      .subscribe(() => clearTimeout(this._closeTimeout));
    fromEvent(panel, 'mouseleave')
      .pipe(takeUntil(this._closed), takeUntilDestroyed(this._destroyRef))
      .subscribe(() => this._scheduleClose());
  }
}
