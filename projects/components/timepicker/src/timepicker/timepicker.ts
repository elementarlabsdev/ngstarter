import type { TimepickerInput } from '../timepicker-input/timepicker-input';
import {
  Component,
  viewChild,
  TemplateRef,
  ViewContainerRef,
  inject,
  signal,
  ChangeDetectionStrategy,
  ElementRef,
  LOCALE_ID,
  input,
  output,
  booleanAttribute,
  computed
} from '@angular/core';
import { formatDate } from '@angular/common';
import { OverlayModule, Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { Option, OPTION_PARENT, type _OptionParent } from '@ngstarter-ui/components/option';
import { TIMEPICKER_CONFIG } from '../timepicker-config';

@Component({
  selector: 'ngs-timepicker',
  exportAs: 'ngsTimepicker',
  imports: [
    OverlayModule,
    Option
  ],
  viewProviders: [{
    provide: OPTION_PARENT,
    useFactory: (): _OptionParent => ({
      multiple: signal(false),
      hideCheckIcon: signal(true)
    })
  }],
  templateUrl: './timepicker.html',
  styleUrl: './timepicker.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs-timepicker'
  }
})
export class Timepicker {
  private _overlay = inject(Overlay);
  private _viewContainerRef = inject(ViewContainerRef);
  private _elementRef = inject(ElementRef<HTMLElement>);
  private _localeId = inject(LOCALE_ID);
  private _config = inject(TIMEPICKER_CONFIG, { optional: true });

  readonly _template = viewChild.required<TemplateRef<any>>('timepickerTemplate');
  readonly _panel = viewChild<ElementRef<HTMLElement>>('panel');

  readonly opened = output<void>();
  readonly closed = output<void>();

  private _overlayRef: OverlayRef | null = null;
  private readonly _input = signal<TimepickerInput | null>(null);
  readonly inputDisabled = computed(() => {
    const control = this._input();
    return !!control && (control.isDisabled() || control.readonly());
  });

  readonly disabled = input(false, {
    transform: booleanAttribute
  });
  interval = input<number, number | string>(
    typeof this._config?.interval === 'string' ? parseInt(this._config.interval, 10) : (this._config?.interval ?? 30),
    {
      transform: (value: number | string) => typeof value === 'string' ? parseInt(value, 10) : value
    }
  );

  protected _timeOptions = computed(() => {
    const input = this._input();
    const min = input?.min();
    const max = input?.max();
    const minTime = min ? this._toTimeString(min) : null;
    const maxTime = max ? this._toTimeString(max) : null;
    const options = [];
    const interval = Math.max(1, this.interval() || 1);

    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m += interval) {
        const value = h.toString().padStart(2, '0') + ':' + m.toString().padStart(2, '0');

        if (minTime && value < minTime) {
          continue;
        }

        if (maxTime && value > maxTime) {
          continue;
        }

        const date = new Date();
        date.setHours(h, m, 0, 0);
        const label = formatDate(date, 'shortTime', this._localeId);
        options.push({ label, value });
      }
    }
    return options;
  });

  private _toTimeString(value: any): string {
    if (value instanceof Date) {
      return value.getHours().toString().padStart(2, '0') + ':' +
        value.getMinutes().toString().padStart(2, '0');
    }

    if (typeof value === 'string') {
      const input = this._input();

      if (input && !/^\d{2}:\d{2}$/.test(value)) {
        return input._parseValue(value);
      }
    }

    return value || '';
  }

  ngOnDestroy(): void { this.close(); }

  _registerInput(input: TimepickerInput) {
    this._input.set(input);
  }

  open() {
    const input = this._input();
    const disabled = typeof this.disabled === 'function' ? this.disabled() : this.disabled;

    if (this._overlayRef || !input || disabled || this.inputDisabled()) {
      return;
    }

    const strategy = this._overlay.position()
      .flexibleConnectedTo(input.getConnectedOverlayOrigin())
      .withPush(false)
      .withTransformOriginOn('.ngs-timepicker-panel')
      .withPositions([
        { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top' },
        { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom' }
      ]);

    this._overlayRef = this._overlay.create({
      positionStrategy: strategy,
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      scrollStrategy: this._overlay.scrollStrategies.reposition(),
      width: input.getOverlayWidth()
    });
    this._copyHostScopeToOverlay(this._overlayRef.overlayElement);

    this._overlayRef.backdropClick().subscribe(() => this.close());
    const portal = new TemplatePortal(this._template(), this._viewContainerRef);
    this._overlayRef.attach(portal);
    const overlay = this._overlayRef;
    const origin = overlay.overlayElement.ownerDocument.activeElement;
    overlay.keydownEvents().subscribe(event => {
      const panel = overlay.overlayElement;
      const active = panel.ownerDocument.activeElement;
      if (event.key === 'Escape' || event.key === 'Tab') {
        if (event.key === 'Escape') event.preventDefault();
        if (panel.contains(active) && origin instanceof HTMLElement) origin.focus({ preventScroll: true });
        this.close();
        return;
      }
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      const options = Array.from(panel.querySelectorAll<HTMLElement>('ngs-option'));
      const index = options.findIndex(o => o === active);
      if (index >= 0 && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        options[index].click();
        return;
      }
      if (!options.length || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      const current = index < 0 ? options.findIndex(o => o.getAttribute('aria-selected') === 'true') : index;
      const next = event.key === 'ArrowDown' ? current + 1 : current < 0 ? options.length - 1 : current - 1;
      options[Math.max(0, Math.min(next, options.length - 1))].focus();
    });
    this.opened.emit();
    this._scrollToSelected();
  }

  close() {
    if (this._overlayRef) {
      this._overlayRef.detach();
      this._overlayRef.dispose();
      this._overlayRef = null;
      this.closed.emit();
    }
  }

  _isSelected(value: string): boolean {
    return this._input()?.currentTime === value;
  }

  private _scrollToSelected() {
    setTimeout(() => {
      const panel = this._panel()?.nativeElement;

      if (!panel) {
        return;
      }

      const selectedOption = panel.querySelector('.ngs-option-selected') as HTMLElement;

      if (!selectedOption) {
        return;
      }

      const optionOffset = selectedOption.offsetTop;
      const optionHeight = selectedOption.offsetHeight;
      const panelScrollTop = panel.scrollTop;
      const panelHeight = panel.offsetHeight;

      if (optionOffset < panelScrollTop) {
        panel.scrollTop = optionOffset;
      } else if (optionOffset + optionHeight > panelScrollTop + panelHeight) {
        panel.scrollTop = optionOffset - panelHeight + optionHeight;
      }
    });
  }

  _selectValue(value: string) {
    const input = this._input();

    if (input) {
      input._setValue(value);
    }
    this.close();
  }

  isOpen() {
    return !!this._overlayRef;
  }

  private _copyHostScopeToOverlay(overlayElement: HTMLElement) {
    const hostAttributes = this._elementRef.nativeElement.attributes;

    for (let i = 0; i < hostAttributes.length; i++) {
      const attribute = hostAttributes.item(i);

      if (attribute?.name.startsWith('_nghost-')) {
        overlayElement.setAttribute(attribute.name, '');
        return;
      }
    }
  }
}
