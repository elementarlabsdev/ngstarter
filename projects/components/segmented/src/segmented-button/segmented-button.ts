import {
  booleanAttribute,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  ChangeDetectionStrategy
} from '@angular/core';
import { SEGMENTED } from '../types';
import { Segmented } from '../segmented/segmented';
import { Ripple } from '@ngstarter-ui/components/core';

@Component({
  selector: 'ngs-segmented-button,[ngs-segmented-button]',
  exportAs: 'ngsSegmentedButton',
  templateUrl: './segmented-button.html',
  styleUrl: './segmented-button.scss',
  hostDirectives: [
    Ripple
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    'class': 'ngs-segmented-button',
    'role': 'button',
    '[attr.disabled]': 'nativeButton && isDisabled() ? "" : null',
    '[attr.tabindex]': 'isDisabled() ? -1 : 0',
    '(keydown)': 'handleKeydown($event)',
    '[attr.aria-pressed]': '_isSelected',
    '[attr.aria-disabled]': 'isDisabled() || null',
    '[class.is-readonly]': 'isReadonly()',
    '[class.icon-only]': 'iconOnly()',
    '[class.is-selected]': '_isSelected',
    '[class.is-disabled]': 'isDisabled() || null',
    '(click)': '_handleClick()',
  }
})
export class SegmentedButton {
  private _segmented = inject<Segmented>(SEGMENTED, { skipSelf: true });

  value = input.required<any>();
  disabled = input(false, {
    transform: booleanAttribute
  });
  iconOnly = input(false, {
    transform: booleanAttribute
  });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly nativeButton = this.host.nativeElement.localName === 'button';
  protected readonly isReadonly = this._segmented.readonly;
  protected readonly isDisabled = computed(() => this.disabled() || this._segmented.disabled());

  constructor() {
    const ripple = inject(Ripple, { self: true });
    effect(() => ripple.disabled.set(this.isDisabled() || this.isReadonly()));
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if (this.nativeButton || this.isDisabled()) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) this.host.nativeElement.click();
    }
  }

  get _isSelected(): boolean {
    return this._segmented.api.isSelected(this.value());
  }

  get api() {
    return {
      isSelected: () => this._isSelected
    }
  }

  protected _handleClick() {
    if (!this.isDisabled()) this._segmented.api.select(this.value());
  }
}
