import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  NgModule,
  numberAttribute,
  ChangeDetectionStrategy
} from '@angular/core';

export type SpinnerMode = 'determinate' | 'indeterminate';

@Component({
  selector: 'ngs-progress-spinner',
  exportAs: 'ngsProgressSpinner',
  host: {
    'role': 'progressbar',
    'class': 'ngs-progress-spinner',
    'tabindex': '-1',
    '[class.mdc-circular-progress--indeterminate]': 'mode() === "indeterminate"',
    '[class.ngs-progress-spinner-indeterminate]': 'mode() === "indeterminate"',
    '[class.ngs-progress-spinner-determinate]': 'mode() === "determinate"',
    '[style.width.px]': 'diameter()',
    '[style.height.px]': 'diameter()',
    '[style.--ngs-progress-spinner-size]': 'diameter() + "px"',
    '[style.--ngs-progress-spinner-active-indicator-width]': '_actualStrokeWidth() + "px"',
    '[class]': '"ngs-" + color()',
    '[attr.aria-valuemin]': '0',
    '[attr.aria-valuemax]': '100',
    '[attr.aria-valuenow]': 'mode() === "determinate" ? value() : null',
    '[attr.mode]': 'mode()',
  },
  templateUrl: './progress-spinner.html',
  styleUrl: './progress-spinner.scss',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class ProgressSpinner {
  readonly color = input<string>('primary');
  readonly mode = input<SpinnerMode>('indeterminate');
  readonly value = input(0, { transform: numberAttribute });
  readonly diameter = input(100, { transform: numberAttribute });
  readonly strokeWidth = input<number | undefined, unknown>(undefined, { transform: numberAttribute });

  public readonly _elementRef = inject(ElementRef);

  readonly _actualStrokeWidth = computed(() => Math.min(this.strokeWidth() || this.diameter() / 10, this.diameter() / 2));

  _circleRadius() {
    return (this.diameter() - this._actualStrokeWidth()) / 2;
  }

  _viewBox() {
    const viewBox = this.diameter();
    return `0 0 ${viewBox} ${viewBox}`;
  }

  _strokeCircumference() {
    return 2 * Math.PI * this._circleRadius();
  }

  _strokeDashOffset() {
    if (this.mode() === 'determinate') {
      return (this._strokeCircumference() * (100 - this.value())) / 100;
    }
    return null;
  }

  _circleStrokeWidth() {
    return (this._actualStrokeWidth() / this.diameter()) * 100;
  }
}

@NgModule({
  imports: [ProgressSpinner],
  exports: [ProgressSpinner],
})
export class ProgressSpinnerModule {}
