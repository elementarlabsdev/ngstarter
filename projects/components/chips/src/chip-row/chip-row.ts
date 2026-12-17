import {
  Component,
  ChangeDetectionStrategy,
  input,
  booleanAttribute,
  forwardRef,
  viewChild,
  ElementRef,
  ChangeDetectorRef,
  inject,
  effect,
  signal,
  output
} from '@angular/core';
import { Chip } from '../chip/chip';
import { AutoFocusDirective } from '@ngstarter-ui/components/core';

export interface ChipEditedEvent {
  /** The chip row that was edited. */
  chip: ChipRow;

  /** The value of the chip row after it was edited. */
  value: string;
}

@Component({
  selector: 'ngs-chip-row',
  exportAs: 'ngsChipRow',
  imports: [
    AutoFocusDirective
  ],
  templateUrl: '../chip/chip.html',
  styleUrl: '../chip/chip.scss',
  providers: [
    {
      provide: Chip,
      useExisting: forwardRef(() => ChipRow)
    }
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs-chip ngs-chip-row',
    '[class.ngs-chip-disabled]': 'isDisabled()',
    '[class.ngs-chip-editing]': '_editing',
    '[class.ngs-chip-editable]': 'editable()',
    '[class.ngs-chip-filled]': 'appearance() === "filled"',
    '[class.ngs-chip-outlined]': 'appearance() === "outlined"',
    '[attr.aria-disabled]': 'isDisabled()',
    'role': 'row',
    '(keydown)': '_handleKeydown($event)',
    '(click)': '_handleClick($event)',
  },
})
export class ChipRow extends Chip {
  private _changeDetectorRef = inject(ChangeDetectorRef);

  private readonly _editInput = viewChild<ElementRef<HTMLSpanElement>>('editInput');

  constructor() {
    super();
    effect(() => {
      if (this.isDisabled() || this.isReadonly() || !this.editable()) {
        this._editing = false;
        this._changeDetectorRef.markForCheck();
      }
    });
  }

  alreadyEdited = signal(false);

  editable = input(false, { transform: booleanAttribute });

  readonly edited = output<ChipEditedEvent>();

  /**
   * Allows for use of the template-bound $event object
   */
  override _handleKeydown(event: KeyboardEvent): void {
    if (!event.isComposing && this.editable() && !this.isDisabled() && !this.isReadonly()) {
      if (this._editing) {
        if (event.key === 'Enter') {
          this._stopEditing();
          event.preventDefault();
        } else if (event.key === 'Escape') {
          this._editing = false;
          this._changeDetectorRef.markForCheck();
          event.preventDefault();
        }
      }
    }
  }

  override _handleBlur(): void {
    if (this._editing) {
      this._stopEditing();
    }
  }

  _handleClick(event: MouseEvent): void {
    if (!this.isDisabled() && !this.isReadonly()) {
      if (this.editable() && !this._editing && this.alreadyEdited()) {
        this._startEditing();
      }
      event.preventDefault();
      event.stopPropagation();
    }
  }

  _startEditing(): void {
    if (this.editable() && !this.isDisabled() && !this.isReadonly() && !this._editing) {
      this.alreadyEdited.set(true);
      this._editing = true;
      this._changeDetectorRef.markForCheck();
    }
  }

  private _stopEditing(): void {
    if (this._editing) {
      this._editing = false;
      if (this.isDisabled() || this.isReadonly() || !this.editable()) return;
      const newValue = this._editInput()!.nativeElement.innerText.trim();
      this.edited.emit({ chip: this, value: newValue });
      this._changeDetectorRef.markForCheck();
    }
  }
}
