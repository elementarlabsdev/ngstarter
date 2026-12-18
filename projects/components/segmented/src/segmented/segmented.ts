import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  contentChildren,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { SegmentedTriggerSize, SEGMENTED } from '../types';
import { SegmentedButton } from '../segmented-button/segmented-button';

@Component({
  selector: 'ngs-segmented',
  exportAs: 'ngsSegmented',
  templateUrl: './segmented.html',
  styleUrl: './segmented.scss',
  providers: [
    {
      provide: SEGMENTED,
      useExisting: forwardRef(() => Segmented)
    }
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    '(focusout)': 'onFocusOut($event)',
    '[attr.aria-readonly]': 'readonly() || null',
    'class': 'ngs-segmented',
    '[class.is-disabled]': 'disabled()',
    '[attr.ngs-segmented-size]': 'size()',
  },
})
export class Segmented implements FormValueControl<any> {
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly touch = output<void>();

  protected onFocusOut(event: FocusEvent): void {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) {
      this.touch.emit();
    }
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly _buttons = contentChildren(SegmentedButton, { descendants: true });
  readonly _buttonElements = contentChildren(SegmentedButton, {
    read: ElementRef<HTMLElement>, descendants: true,
  });
  protected readonly thumb = signal<{ start: number; top: number; width: number; height: number } | null>(null);

  readonly value = model<any>(null);
  disabled = input(false, {
    transform: booleanAttribute
  });
  size = input<SegmentedTriggerSize>('default');

  get api() {
    return {
      isSelected: (value: any) => this.isSelected(value),
      select: (value: any) => this._select(value)
    };
  }

  constructor() {
    afterRenderEffect(onCleanup => {
      this.size();
      this.readonly();
      this.disabled();
      const elements = this._buttonElements();
      const index = this._buttons().findIndex(button => button._isSelected);
      const selected = elements[index]?.nativeElement;
      if (!selected) {
        this.thumb.set(null);
        return;
      }

      const host = this.host.nativeElement;
      const measure = () => {
        const top = selected.offsetTop;
        const width = selected.offsetWidth;
        const height = selected.offsetHeight;
        const rtl = getComputedStyle(host).direction === 'rtl';
        const start = rtl ? host.clientWidth - selected.offsetLeft - width : selected.offsetLeft;
        this.thumb.update(previous =>
          previous && previous.start === start && previous.width === width &&
          previous.top === top && previous.height === height ? previous : { start, top, width, height });

        if (host.scrollWidth <= host.clientWidth) return;
        const bounds = host.getBoundingClientRect();
        const button = selected.getBoundingClientRect();
        if (button.left < bounds.left) host.scrollLeft += button.left - bounds.left;
        else if (button.right > bounds.right) host.scrollLeft += button.right - bounds.right;
      };

      measure();
      // A label, projected icon or web font can move the selected item without a window resize.
      const observer = new ResizeObserver(measure);
      observer.observe(host);
      for (const element of elements) observer.observe(element.nativeElement);
      onCleanup(() => observer.disconnect());
    });
  }

  private _select(value: any): void {
    if (!this.disabled() && !this.readonly()) {
      this.value.set(value);
    }
  }

  isSelected(value: any): boolean {
    return this.value() != null && Object.is(this.value(), value);
  }
}
