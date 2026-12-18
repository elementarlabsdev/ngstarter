import {
  booleanAttribute,
  ChangeDetectionStrategy,
  ElementRef,
  Component,
  forwardRef,
  inject,
  input,
  linkedSignal,
  viewChild,
  output,
} from '@angular/core';
import { Icon } from '@ngstarter-ui/components/icon';
import { ButtonToggleGroup } from '../button-toggle-group/button-toggle-group';
import { Ripple } from '@ngstarter-ui/components/core';

let nextId = 0;

@Component({
  selector: 'ngs-button-toggle',
  exportAs: 'ngsButtonToggle',
  imports: [
    Icon,
    Ripple
  ],
  templateUrl: './button-toggle.html',
  styleUrl: './button-toggle.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.ngs-button-toggle-checked]': 'isChecked',
    '[class.ngs-button-toggle-disabled]': 'isDisabled',
    '[class.standalone]': '!buttonToggleGroup',
    '[class.is-readonly]': 'isReadonly',
    '[class.only-icon]': 'onlyIcon() || buttonToggleGroup?.onlyIcon()',
    '[attr.id]': 'id()',
    'class': 'ngs-button-toggle',
  },
})
export class ButtonToggle {
  id = input<string>(`ngs-button-toggle-${nextId++}`);
  value = input<any>(undefined);
  name = input<string | undefined>(undefined);
  checked = input(false, { transform: booleanAttribute });
  disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  onlyIcon = input(false, { transform: booleanAttribute });

  private readonly standaloneChecked = linkedSignal(() => this.checked());
  private readonly button = viewChild.required<ElementRef<HTMLButtonElement>>('button');

  get isChecked(): boolean {
    const group = this.buttonToggleGroup;
    if (!group) return this.standaloneChecked();
    return group.value() === undefined ? this.checked() : group._isSelected(this.value());
  }

  protected get isRadio(): boolean {
    return !!this.buttonToggleGroup && !this.buttonToggleGroup.multiple();
  }

  _focus(): void {
    this.button().nativeElement.focus();
  }

  readonly change = output<any>();

  public buttonToggleGroup = inject(forwardRef(() => ButtonToggleGroup), { optional: true });

  get isDisabled(): boolean {
    return this.disabled() || !!this.buttonToggleGroup?.disabled();
  }

  get isReadonly(): boolean {
    return this.buttonToggleGroup?.readonly() ?? this.readonly();
  }

  get _hasSelectionIndicator(): boolean {
    return !!this.buttonToggleGroup && !this.buttonToggleGroup.hideSelectionIndicator();
  }

  _onButtonClick() {
    if (this.isDisabled || this.isReadonly) return;
    if (this.buttonToggleGroup) {
      this.buttonToggleGroup._onButtonClick(this);
    } else {
      this.standaloneChecked.update(checked => !checked);
      this.change.emit({ source: this, value: this.value() });
    }
  }
}
