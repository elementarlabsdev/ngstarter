import {
  Directive,
  ElementRef,
  inject,
  OnDestroy,
  LOCALE_ID,
  input,
  model,
  output,
  booleanAttribute,
  signal,
  Injector,
  effect,
  untracked,
} from '@angular/core';
import {
  AbstractControl,
  NG_VALIDATORS,
  ValidationErrors,
  Validator
} from '@angular/forms';
import { FormValueControl, transformedValue } from '@angular/forms/signals';
import { connectLegacyNativeFormControl } from '@ngstarter-ui/components/core';
import { formatDate } from '@angular/common';
import { Timepicker } from '../timepicker/timepicker';
import { FormField } from '@ngstarter-ui/components/form-field';

@Directive({
  selector: 'input[ngsTimepicker]',
  standalone: true,
  providers: [
    {
      provide: NG_VALIDATORS,
      useFactory: (): Validator => {
        const injector = inject(Injector);
        return {
          validate: control => injector.get(TimepickerInput).validate(control),
          registerOnValidatorChange: callback => injector.get(TimepickerInput).registerOnValidatorChange(callback),
        };
      },
      multi: true
    }
  ],
  host: {
    'class': 'ngs-timepicker-input',
    '[disabled]': 'isDisabled()',
    '[readOnly]': 'readonly()',
    '[value]': 'rawValue()',
    '(input)': '_onInput($any($event.target).value)',
    '(blur)': '_onBlur()',
    '(focus)': '_onFocus()',
    '(click)': '_onClick()',
  }
})
export class TimepickerInput<D = any> implements FormValueControl<D | string | null>, OnDestroy, Validator {
  private _elementRef = inject(ElementRef<HTMLInputElement>);
  private _formField = inject(FormField, { optional: true });
  private _localeId = inject(LOCALE_ID);

  private readonly legacyDisabled = signal(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly min = input<NonNullable<D | string> | undefined, unknown>(undefined, { transform: value => (value ?? undefined) as NonNullable<D | string> | undefined });
  readonly max = input<NonNullable<D | string> | undefined, unknown>(undefined, { transform: value => (value ?? undefined) as NonNullable<D | string> | undefined });
  readonly value = model<D | string | null>(null);
  readonly touch = output<void>();

  isDisabled(): boolean {
    return this.disabled() || this.legacyDisabled();
  }

  readonly openOnClick = input<boolean, unknown>(true, {
    transform: booleanAttribute
  });

  readonly ngsTimepicker = input.required<Timepicker>();
  private _timepicker: Timepicker;

  private _validatorOnChange: () => void = () => {};

  private _modelValue = '';
  private _timepickerOpenedSubscription?: { unsubscribe(): void };
  private _timepickerClosedSubscription?: { unsubscribe(): void };
  private _isTimepickerOpen = false;
  private _lastExternalDate: Date | null = null;

  protected readonly rawValue = transformedValue(this.value, {
    parse: (raw: string) => {
      const time = this._parseValue(raw);
      const value = this._lastExternalDate && this.isTimeString(time)
        ? this._mergeTimeIntoDate(time, this._lastExternalDate) as D
        : time;
      return time && !this.isTimeString(time)
        ? { value, error: { kind: 'ngsTimepickerParse', message: 'Enter a valid time.' } }
        : { value };
    },
    format: value => {
      this._modelValue = this._toTimeString(value);
      this._lastExternalDate = value instanceof Date ? value : null;
      return this._formatValue(value);
    },
  });

  constructor() {
    connectLegacyNativeFormControl(this.value, this.touch, value => {
      this.value.set(value);
      this._elementRef.nativeElement.value = this.rawValue();
    }, this.legacyDisabled.set);
    effect(() => {
      this.min();
      this.max();
      this._validatorOnChange();
    });

    effect(() => {
      const picker = this.ngsTimepicker();
      untracked(() => {
        this._registerTimepicker(picker);
      });
    });
  }

  ngOnDestroy() {
    this._unsubscribeTimepicker();
  }

  private _registerTimepicker(value: Timepicker) {
    if (value && value !== this._timepicker) {
      this._unsubscribeTimepicker();
      this._timepicker = value;
      this._timepicker._registerInput(this);
      this._timepickerOpenedSubscription = this._timepicker.opened.subscribe(() => {
        this._isTimepickerOpen = true;
      });
      this._timepickerClosedSubscription = this._timepicker.closed.subscribe(() => {
        this._isTimepickerOpen = false;
        this._validatorOnChange();
        this._updateNativeValidity(this._doValidate(this._modelValue));
      });
    }
  }

  private _unsubscribeTimepicker() {
    this._timepickerOpenedSubscription?.unsubscribe();
    this._timepickerClosedSubscription?.unsubscribe();
    this._timepickerOpenedSubscription = undefined;
    this._timepickerClosedSubscription = undefined;
  }

  registerOnValidatorChange(fn: () => void): void {
    this._validatorOnChange = fn;
  }

  validate(control: AbstractControl): ValidationErrors | null {
    if (this._isTimepickerOpen) {
      return null;
    }

    const value = control.value;
    const errors = this._doValidate(value);
    this._updateNativeValidity(errors);
    return errors;
  }

  private _doValidate(value: any): ValidationErrors | null {
    if (!value) {
      return null;
    }

    const parsedValue = this._parseValue(value);
    const isValid = this.isTimeString(parsedValue);

    if (!isValid) {
      return { 'ngsTimepickerParse': { text: value } };
    }

    const min = this.min();

    if (min) {
      const minTime = this._toTimeString(min);

      if (parsedValue < minTime) {
        return { 'ngsTimepickerMin': { min: minTime, actual: parsedValue } };
      }
    }

    const max = this.max();

    if (max) {
      const maxTime = this._toTimeString(max);

      if (parsedValue > maxTime) {
        return { 'ngsTimepickerMax': { max: maxTime, actual: parsedValue } };
      }
    }

    return null;
  }

  private _updateNativeValidity(errors: ValidationErrors | null): void {
    const element = this._elementRef.nativeElement;

    if (typeof element.setCustomValidity !== 'function') {
      return;
    }

    if (!errors) {
      element.setCustomValidity('');
    } else {
      const errorKey = Object.keys(errors)[0];
      element.setCustomValidity(errorKey);
    }
  }

  _onInput(value: string): void {
    if (this.isDisabled() || this.readonly()) return;
    this._modelValue = this._parseValue(value);
    this.rawValue.set(value);
    this._formField?.control()?.stateChanges.set(undefined);
    if (!this._isTimepickerOpen) this._updateNativeValidity(this._doValidate(this._modelValue));
  }

  _onBlur(): void {
    this._elementRef.nativeElement.value = this._formatValue(this._modelValue);
    this.touch.emit();
  }

  private isTimeString(value: string): boolean {
    return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
  }

  private _toTimeString(value: any): string {
    if (value instanceof Date) {
      return value.getHours().toString().padStart(2, '0') + ':' +
        value.getMinutes().toString().padStart(2, '0');
    }

    if (typeof value === 'string') {
      if (!/^\d{2}:\d{2}$/.test(value)) {
        return this._parseValue(value);
      }
    }

    return value || '';
  }

  _onFocus() {
    if (this.openOnClick() && !this.isDisabled() && !this.readonly()) {
      this.ngsTimepicker().open();
    }
  }

  _onClick() {
    if (this.openOnClick() && !this.isDisabled() && !this.readonly()) {
      this.ngsTimepicker().open();
    }
  }

  _setValue(value: string): void {
    if (this.isDisabled() || this.readonly()) return;
    this.value.set(this._lastExternalDate
      ? this._mergeTimeIntoDate(value, this._lastExternalDate) as D
      : value);
    this._modelValue = value;
    this._formField?.control()?.stateChanges.set(undefined);
    this._elementRef.nativeElement.value = this._formatValue(value);
    this._elementRef.nativeElement.focus();
  }

  private _mergeTimeIntoDate(time: string, date: Date): Date {
    const [h, m] = time.split(':').map(v => parseInt(v, 10));
    const newDate = new Date(date);
    newDate.setHours(h, m, 0, 0);
    return newDate;
  }

  private _formatValue(value: any): string {
    if (value instanceof Date) {
      return formatDate(value, 'shortTime', this._localeId);
    }

    if (typeof value !== 'string' || !this.isTimeString(value)) {
      return value || '';
    }

    const [h, m] = value.split(':');
    const date = new Date();
    date.setHours(+h, +m, 0, 0);
    return formatDate(date, 'shortTime', this._localeId);
  }

  _parseValue(value: any): string {
    if (!value) {
      return '';
    }

    if (value instanceof Date) {
      return value.getHours().toString().padStart(2, '0') + ':' +
        value.getMinutes().toString().padStart(2, '0');
    }

    if (typeof value !== 'string') {
      return '';
    }

    if (/^\d{1,2}:\d{2}$/.test(value)) {
      const [h, m] = value.split(':');
      return h.padStart(2, '0') + ':' + m.padStart(2, '0');
    }

    if (/^\d{1,2}$/.test(value)) {
      return value;
    }

    let tryValue = value;

    if (/^\d{1,2}\s?(am|pm)$/i.test(value)) {
      tryValue = value.replace(/(am|pm)/i, ':00 $1');
    }

    const date = new Date('1970-01-01 ' + tryValue);

    if (!isNaN(date.getTime())) {
      const h = date.getHours().toString().padStart(2, '0');
      const m = date.getMinutes().toString().padStart(2, '0');
      return `${h}:${m}`;
    }

    return value;
  }

  get currentTime(): string {
    return this._modelValue;
  }

  getConnectedOverlayOrigin(): ElementRef {
    return this._formField?.container() ?? this._elementRef;
  }

  getOverlayWidth(): string | number {
    return this._formField?.container().nativeElement.getBoundingClientRect().width ?? 'auto';
  }
}
