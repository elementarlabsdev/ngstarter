import { booleanAttribute, Directive, inject, input } from '@angular/core';
import { Chip } from './chip/chip';

@Directive({
  selector: 'ngs-chip-remove, [ngsChipRemove]',
  host: {
    'class': 'ngs-chip-remove',
    '[attr.disabled]': 'disabled() || _parentChip.isDisabled() || _parentChip.isReadonly() || null',
    '(click)': '_handleClick($event)',
  },
})
export class ChipRemove {
  readonly disabled = input(false, { transform: booleanAttribute });
  protected _parentChip = inject(Chip);

  _handleClick(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (!this.disabled() && !this._parentChip.isDisabled() && !this._parentChip.isReadonly()) {
      this._parentChip.remove();
    }
  }
}
