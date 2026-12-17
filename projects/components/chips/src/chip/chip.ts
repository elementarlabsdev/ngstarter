import {
  Component,
  ChangeDetectionStrategy,
  input,
  ElementRef,
  inject,
  booleanAttribute,
  output,
} from '@angular/core';
import { CHIP_LISTBOX_STATE } from '../chip-listbox-state';
import { AutoFocusDirective } from '@ngstarter-ui/components/core';

export type ChipTone = 'review' | 'info' | 'success' | 'warning' | 'danger' | 'neutral';

@Component({
  selector: 'ngs-chip',
  exportAs: 'ngsChip',
  imports: [
    AutoFocusDirective
  ],
  templateUrl: './chip.html',
  styleUrl: './chip.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs-chip',
    '[class.ngs-chip-disabled]': 'isDisabled()',
    '[class.ngs-chip-readonly]': 'isReadonly()',
    '[class.ngs-chip-with-dot]': 'tone() && showDot()',
    '[attr.data-ngs-tone]': 'tone()',
    '[attr.appearance]': 'appearance()',
    '[attr.aria-disabled]': 'isDisabled()',
  },
})
export class Chip {
  readonly _elementRef = inject(ElementRef);
  protected _editing = false;
  private readonly group = inject(CHIP_LISTBOX_STATE, { optional: true });

  isDisabled(): boolean {
    return this.disabled() || !!this.group?.disabled();
  }

  isReadonly(): boolean {
    return !!this.group?.readonly();
  }

  /** A compact, labeled status with a leading indicator. */
  readonly tone = input<ChipTone>();
  readonly showDot = input(true, { transform: booleanAttribute });
  appearance = input<string>('filled');
  disabled = input(false, { transform: booleanAttribute });
  value = input<any>(undefined);

  readonly destroyed = output<{ chip: Chip; }>();
  readonly removed = output<{ chip: Chip; }>();

  remove(): void {
    if (!this.isDisabled() && !this.isReadonly()) {
      this.removed.emit({ chip: this });
    }
  }

  ngOnDestroy() {
    this.destroyed.emit({ chip: this });
  }

  _handleKeydown(event: KeyboardEvent): void {
  }

  _handleBlur(): void {
  }
}
