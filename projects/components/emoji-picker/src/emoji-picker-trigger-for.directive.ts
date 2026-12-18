import {
  DestroyRef,
  Directive,
  ElementRef, forwardRef,
  inject,
  Injector,
  input,
  output,
  TemplateRef,
  ViewContainerRef
} from '@angular/core';
import { PopoverPosition } from '@ngstarter-ui/components/popover';
import {
  ConnectedPosition,
  FlexibleConnectedPositionStrategy,
  Overlay,
  OverlayConfig,
  OverlayRef
} from '@angular/cdk/overlay';
import { Directionality } from '@angular/cdk/bidi';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { _getEventTarget } from '@angular/cdk/platform';
import { TemplatePortal } from '@angular/cdk/portal';
import { PositionManager } from '@ngstarter-ui/components/overlay';
import { EMOJI_PICKER_TRIGGER_FOR } from './types';

@Directive({
  selector: '[ngsEmojiPickerTriggerFor]',
  exportAs: 'ngsEmojiPickerTriggerFor',
  host: {
    '(click)': '_onClick($event)'
  }
})
export class EmojiPickerTriggerForDirective {
  private _overlay = inject(Overlay);
  private _elementRef: ElementRef<HTMLElement> = inject(ElementRef);
  private _directionality = inject(Directionality, { optional: true });
  private _viewContainerRef = inject(ViewContainerRef);
  private _injector = inject(Injector);
  private _overlayRef: OverlayRef | null = null;
  private _destroyRef = inject(DestroyRef);

  for = input.required<TemplateRef<any>>({
    alias: 'ngsEmojiPickerTriggerFor'
  });

  position = input<PopoverPosition>('below-start');

  readonly opened = output<void>();
  readonly closed = output<void>();

  get api() {
    return {
      close: () => this._close()
    }
  }

  constructor() {
    this._destroyRef.onDestroy(() => this._overlayRef?.dispose());
  }

  protected _onClick(event: Event) {
    event.stopPropagation();
    event.preventDefault();

    if (this._overlayRef?.hasAttached()) {
      this._close();
      return;
    }
    this.opened.emit();
    this._overlayRef = this._overlay.create(this._getOverlayConfig());
    this._overlayRef.attach(this._getPopoverContentPortal());
    this._overlayRef.keydownEvents().subscribe(event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        this._close();
        this._elementRef.nativeElement.focus();
      }
    });
    this._subscribeToOutsideClicks();
  }

  private _close() {
    const overlay = this._overlayRef;
    if (!overlay) return;
    this._overlayRef = null;
    overlay.dispose();
    this.closed.emit();
  }

  private _subscribeToOutsideClicks() {
    if (this._overlayRef) {
      this._overlayRef
        .outsidePointerEvents()
        .pipe(takeUntilDestroyed(this._destroyRef))
        .subscribe(event => {
          const target = _getEventTarget(event) as Element;
          const element = this._elementRef.nativeElement;

          if (target !== element && !element.contains(target)) {
            this._close();
          }
        })
      ;
    }
  }

  private _getPopoverContentPortal() {
    const injector = Injector.create({
      providers: [
        {
          provide: EMOJI_PICKER_TRIGGER_FOR,
          useValue: this,
        }
      ],
      parent: this._injector
    });
    return new TemplatePortal(
      this.for(),
      this._viewContainerRef,
      null,
      injector
    );
  }

  private _getOverlayConfig() {
    return new OverlayConfig({
      positionStrategy: this._getOverlayPositionStrategy(),
      scrollStrategy: this._overlay.scrollStrategies.reposition(),
      direction: this._directionality || undefined
    });
  }

  private _getOverlayPositionStrategy(): FlexibleConnectedPositionStrategy {
    return this._overlay
      .position()
      .flexibleConnectedTo(this._elementRef)
      .setOrigin(this._elementRef)
      .withViewportMargin(8)
      .withGrowAfterOpen()
      .withPositions(this._getOverlayPositions())
    ;
  }

  private _getOverlayPositions(): ConnectedPosition[] {
    return (new PositionManager()).build(this.position());
  }
}
