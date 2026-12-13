import {
  Component,
  input,
  numberAttribute,
  computed,
  ChangeDetectionStrategy,
} from '@angular/core';

@Component({
  selector: 'ngs-gauge',
  exportAs: 'ngsGauge',
  templateUrl: './gauge.html',
  styleUrl: './gauge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ngs-gauge',
  },
})
export class Gauge {
  value = input(0, {
    transform: numberAttribute,
  });
  strokeWidth = input(10, {
    transform: numberAttribute,
  });
  radius = input(50, {
    transform: numberAttribute,
  });

  /** The visible arc in degrees. A partial arc leaves a centered gap at the bottom. */
  readonly arc = input(360, { transform: numberAttribute });
  protected readonly sweep = computed(() => Math.max(0, Math.min(360, this.arc())));
  protected readonly rotation = computed(() =>
    this.sweep() === 360 ? -90 : 270 - this.sweep() / 2,
  );
  protected readonly filled = computed(
    () => (this.sweep() * Math.max(0, Math.min(100, this.value()))) / 100,
  );
}
