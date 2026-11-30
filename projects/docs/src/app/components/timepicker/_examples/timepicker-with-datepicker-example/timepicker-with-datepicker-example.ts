import { Component, ChangeDetectionStrategy, computed, signal } from '@angular/core';
import { FormField as SignalFormField, form } from '@angular/forms/signals';
import { Input } from '@ngstarter-ui/components/input';
import { Datepicker, DatepickerInput, DatepickerToggle } from '@ngstarter-ui/components/datepicker';
import { FormField, IconButtonSuffix, Label } from '@ngstarter-ui/components/form-field';
import { Timepicker, TimepickerInput, TimepickerToggle } from '@ngstarter-ui/components/timepicker';

@Component({
  selector: 'app-timepicker-with-datepicker-example',
  imports: [
    Input,
    Datepicker,
    DatepickerToggle,
    DatepickerInput,
    SignalFormField,
    Label,
    FormField,
    Timepicker,
    TimepickerToggle,
    TimepickerInput,
    IconButtonSuffix
  ],
  templateUrl: './timepicker-with-datepicker-example.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './timepicker-with-datepicker-example.scss'
})
export class TimepickerWithDatepickerExample {
  readonly date = form(signal<Date | null>(null));
  readonly time = form(signal(''));

  readonly value = computed(() => {
    const date = this.date().value();
    const time = this.time().value();
    if (!date || !time || this.time().invalid()) return null;

    const [hours, minutes] = time.split(':').map(Number);
    const meeting = new Date(date);
    meeting.setHours(hours, minutes, 0, 0);
    return meeting;
  });
}
