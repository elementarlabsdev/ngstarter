import {
  Component,
  afterNextRender,
  computed,
  ElementRef,
  inject,
  signal,
  input,
  output,
  linkedSignal,
  model,
  booleanAttribute,
  ChangeDetectionStrategy
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';

// An explicit empty list must still render no swatches.
const useThemeColors: string[] = [];

@Component({
  selector: 'ngs-color-switcher',
  exportAs: 'ngsColorSwitcher',
  imports: [],
  templateUrl: './color-switcher.html',
  styleUrl: './color-switcher.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(focusout)': 'onFocusOut($event)',
    '[attr.aria-readonly]': 'readonly() || null',
    'class': 'ngs-brand-colors',
    '[class.is-disabled]': 'disabled()',
  }
})
export class ColorSwitcher implements FormValueControl<string | null> {
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly touch = output<void>();

  protected onFocusOut(event: FocusEvent): void {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) {
      this.touch.emit();
    }
  }

  readonly value = model<string | null>(null);

  colors = input<string[]>(useThemeColors);
  private readonly themeColors = signal<string[]>([]);
  protected readonly swatches = computed(() => {
    const colors = this.colors();
    return colors === useThemeColors ? this.themeColors() : colors;
  });

  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement;
    afterNextRender({
      read: () => {
        const value = getComputedStyle(host).getPropertyValue('--ngs-brand-colors').trim();
        if (value) this.themeColors.set(value.split(/\s+/));
      },
    });
  }

  selectedColor = input<string>();
  disabled = input(false, {
    transform: booleanAttribute
  });

  protected readonly currentColor = linkedSignal({
    source: () => ({ value: this.value(), selectedColor: this.selectedColor() }),
    computation: ({ value, selectedColor }, previous): string | null | undefined =>
      !previous ? value ?? selectedColor
        : value !== previous.source.value ? value
        : selectedColor,
  });

  readonly colorChange = output<string>();

  selectColor(color: string): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    this.value.set(color);
    this.colorChange.emit(color);
  }
}
