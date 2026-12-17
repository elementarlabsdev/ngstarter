import { booleanAttribute, Directive, inject, input } from '@angular/core';
import { ChipRow } from './chip-row/chip-row';

@Directive({
  selector: 'ngs-chip-edit, [ngsChipEdit]',
  host: {
    'class': 'ngs-chip-edit',
    '[attr.disabled]': 'disabled() || _parentChip.isDisabled() || _parentChip.isReadonly() || null',
    '(click)': '_handleClick($event)',
  },
})
export class ChipEdit {
  readonly disabled = input(false, { transform: booleanAttribute });
  protected _parentChip = inject(ChipRow);

  _handleClick(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (!this.disabled() && !this._parentChip.isDisabled() && !this._parentChip.isReadonly() && this._parentChip.editable()) {
      this._parentChip._startEditing();
    }
  }
}
