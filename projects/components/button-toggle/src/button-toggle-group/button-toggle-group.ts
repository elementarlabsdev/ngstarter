import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  contentChildren,
  computed,
  forwardRef,
  input,
  model,
  output
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { ButtonToggle } from '../button-toggle/button-toggle';

export type ButtonToggleAppearance = 'standard' | 'legacy';

@Component({
  selector: 'ngs-button-toggle-group',
  exportAs: 'ngsButtonToggleGroup',
  templateUrl: './button-toggle-group.html',
  styleUrl: './button-toggle-group.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(focusout)': 'onFocusOut($event)',
    '[attr.aria-readonly]': 'readonly() || null',
    'class': 'ngs-button-toggle-group',
    '[class.ngs-button-toggle-group-standard]': 'appearance() === "standard" && !multiple() && !vertical()',
    '[class.ngs-button-toggle-group-no-indicator]': 'hideSelectionIndicator()',
    '[class.ngs-button-toggle-group-legacy]': 'appearance() === "legacy"',
    '[class.ngs-button-toggle-group-vertical]': 'vertical()',
    '[attr.role]': 'multiple() ? "group" : "radiogroup"',
    '[class.only-icon]': 'onlyIcon()',
    '[attr.aria-disabled]': 'disabled()',
  },
})
export class ButtonToggleGroup implements FormValueControl<any> {
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly touch = output<void>();

  protected onFocusOut(event: FocusEvent): void {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) {
      this.touch.emit();
    }
  }

  readonly _buttonToggles = contentChildren(forwardRef(() => ButtonToggle), { descendants: true });

  appearance = input<ButtonToggleAppearance>('standard');
  disabled = input(false, { transform: booleanAttribute });
  multiple = input(false, { transform: booleanAttribute });
  hideSelectionIndicator = input(false, { transform: booleanAttribute });
  vertical = input(false, { transform: booleanAttribute });
  value = model<any>(undefined);
  onlyIcon = input(false, { transform: booleanAttribute });

  readonly change = output<any>();

  private readonly enabled = computed(() => this._buttonToggles().filter(toggle => !toggle.isDisabled));
  private readonly tabStop = computed(() => this.enabled().find(toggle => toggle.isChecked) ?? this.enabled()[0]);

  _tabIndex(toggle: ButtonToggle): number {
    return this.tabStop() === toggle ? 0 : -1;
  }

  _onKeydown(event: KeyboardEvent, toggle: ButtonToggle): void {
    if (this.multiple() || this.disabled() || event.altKey || event.ctrlKey || event.metaKey) return;
    const items = this.enabled();
    const index = items.indexOf(toggle);
    if (index < 0) return;

    const rtl = (event.currentTarget as HTMLElement).matches(':dir(rtl)');
    let next: number;
    switch (event.key) {
      case 'Home': next = 0; break;
      case 'End': next = items.length - 1; break;
      case 'ArrowDown': next = index + 1; break;
      case 'ArrowUp': next = index - 1; break;
      case 'ArrowRight': next = index + (rtl ? -1 : 1); break;
      case 'ArrowLeft': next = index + (rtl ? 1 : -1); break;
      default: return;
    }

    event.preventDefault();
    event.stopPropagation();
    const target = items[(next + items.length) % items.length];
    target._focus();
    if (!target.isChecked && !this.readonly()) this._onButtonClick(target);
  }

  _emitChangeEvent(value: any): void {
    this.change.emit({ source: this, value });
  }

  _isSelected(val: any): boolean {
    if (this.multiple()) {
      return Array.isArray(this.value()) && this.value().includes(val);
    }
    return this.value() === val;
  }

  _onButtonClick(toggle: ButtonToggle) {
    if (this.disabled() || this.readonly() || toggle.disabled()) {
      return;
    }

    if (this.multiple()) {
      const value = this.value();
      const currentValue = Array.isArray(value)
        ? [...value]
        : this._buttonToggles().filter(item => item.isChecked).map(item => item.value());
      const index = currentValue.indexOf(toggle.value());

      if (index !== -1) {
        currentValue.splice(index, 1);
      } else {
        currentValue.push(toggle.value());
      }
      this._updateValue(currentValue);
    } else {
      this._updateValue(toggle.value());
    }
  }

  private _updateValue(newValue: any) {
    this.value.set(newValue);
    this._emitChangeEvent(newValue);
  }
}
