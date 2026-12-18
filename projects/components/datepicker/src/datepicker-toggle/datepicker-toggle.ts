import {
  Component,
  ChangeDetectionStrategy,
  input,
  inject,
  contentChild,
} from '@angular/core';
import { DatepickerIntl } from '../datepicker-intl';
import { DatepickerToggleIcon } from './datepicker-toggle-icon';
import type { Datepicker } from '../datepicker/datepicker';
import type { DateRangePicker } from '../date-range-picker/date-range-picker';
import { Button } from '@ngstarter-ui/components/button';

@Component({
  selector: 'ngs-datepicker-toggle',
  exportAs: 'ngsDatepickerToggle',
  templateUrl: './datepicker-toggle.html',
  styleUrl: './datepicker-toggle.scss',
  imports: [
    Button
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs-datepicker-toggle',
  },
})
export class DatepickerToggle<D> {
  protected readonly intl = inject(DatepickerIntl);

  readonly for = input<Datepicker<D> | DateRangePicker<D> | null>(null); // Reference to the datepicker

  readonly customIcon = contentChild(DatepickerToggleIcon);

  protected unavailable(): boolean {
    const control = this.for()?._datepickerInput;
    if (!control) return false;
    return 'canSelectDate' in control ? !control.canSelectDate() : control.disabled() || control.readonly();
  }

  _open(event: MouseEvent): void {
    const datepicker = this.for();

    if (datepicker) {
      datepicker.open();
      event.stopPropagation();
    }
  }
}
