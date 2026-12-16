import {
  Component,
  ChangeDetectionStrategy,
  inject,
  input,
  booleanAttribute,
  forwardRef,
  output,
  effect,
  signal
} from '@angular/core';
import { AutoFocusDirective } from '@ngstarter-ui/components/core';
import { CHIP_LISTBOX_STATE } from '../chip-listbox-state';
import { Chip } from '../chip/chip';

@Component({
  selector: 'ngs-chip-option',
  exportAs: 'ngsChipOption',
  imports: [
    AutoFocusDirective
  ],
  templateUrl: '../chip/chip.html',
  styleUrl: '../chip/chip.scss',
  providers: [
    {
      provide: Chip,
      useExisting: forwardRef(() => ChipOption)
    }
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs-chip ngs-chip-option',
    '[class.ngs-chip-selected]': 'isSelected',
    '[class.ngs-chip-disabled]': 'isDisabled()',
    '[class.ngs-chip-filled]': 'appearance() === "filled"',
    '[class.ngs-chip-outlined]': 'appearance() === "outlined"',
    '[attr.aria-selected]': 'isSelected',
    '[attr.aria-disabled]': 'isDisabled()',
    'role': 'option',
    '[attr.tabindex]': 'isDisabled() ? -1 : 0',
    '(keydown)': 'onActivate($event)',
    '(click)': 'toggleSelected()',
  },
})
export class ChipOption extends Chip {
  selected = input(false, { transform: booleanAttribute });
  private readonly listbox = inject(CHIP_LISTBOX_STATE, { optional: true });
  private readonly _internalSelected = signal(false);

  constructor() {
    super();
    effect(() => {
      this._setSelected(this.selected());
    });
  }

  get isSelected(): boolean {
    return this._internalSelected();
  }
  _setSelected(value: boolean) {
    this._internalSelected.set(value);
  }

  readonly selectionChange = output<{
    source: ChipOption;
    selected: boolean;
  }>();

  protected isDisabled(): boolean {
    return this.disabled() || !!this.listbox?.disabled();
  }

  protected onActivate(event: KeyboardEvent): void {
    if (event.target !== event.currentTarget || (event.key !== ' ' && event.key !== 'Enter')) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (!event.repeat) this.toggleSelected();
  }

  toggleSelected(): void {
    if (!this.isDisabled() && !this.listbox?.readonly()) {
      this._setSelected(!this.isSelected);
      this.selectionChange.emit({ source: this, selected: this.isSelected });
    }
  }
}
