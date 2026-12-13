import { ChangeDetectionStrategy, Component, signal, computed } from '@angular/core';
import { Card, CardHeader, CardTitle, CardContent } from '@ngstarter-ui/components/card';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';
import { Input } from '@ngstarter-ui/components/input';
import {
  FormField,
  Label,
  IconPrefix,
  IconSuffix,
  IconButtonSuffix,
  TextPrefix,
  TextSuffix,
  Error,
} from '@ngstarter-ui/components/form-field';
import { PinInput } from '@ngstarter-ui/components/pin-input';
import { PhoneInput } from '@ngstarter-ui/components/phone-input';
import { NumberInput } from '@ngstarter-ui/components/number-input';
import { CreditCardNumberMaskDirective } from '@ngstarter-ui/components/input-mask';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { creditCardNumberValidator } from '@ngstarter-ui/components/input-validator';
import { PasswordStrength } from '@ngstarter-ui/components/password-strength';
import { CountrySelect } from '@ngstarter-ui/components/country-select';
import { CurrencySelect } from '@ngstarter-ui/components/currency-select';
import { DateFormatSelect } from '@ngstarter-ui/components/date-format-select';
import { TimezoneSelect } from '@ngstarter-ui/components/timezone-select';

@Component({
  selector: 'app-aero-fields',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    Button,
    Icon,
    Input,
    FormField,
    Label,
    IconPrefix,
    IconSuffix,
    IconButtonSuffix,
    TextPrefix,
    TextSuffix,
    Error,
    PinInput,
    PhoneInput,
    NumberInput,
    CreditCardNumberMaskDirective,
    CountrySelect,
    PasswordStrength,
    ReactiveFormsModule,
    CurrencySelect,
    DateFormatSelect,
    TimezoneSelect,
  ],
  templateUrl: './aero-fields.html',
  styleUrl: './aero-fields.scss',
})
export class AeroFields {
  readonly preview = signal(true);
  readonly cardNumber = new FormControl('4242 4242 4242 4242', {
    nonNullable: true,
    validators: [creditCardNumberValidator()],
  });
  readonly previewPin = signal(true);
  private readonly countries = new Intl.DisplayNames('en', { type: 'region' });
  private readonly currencies = new Intl.DisplayNames('en', { type: 'currency' });
  private readonly amounts = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  readonly formatCountry = (code: string) => this.countries.of(code) ?? code;
  readonly formatCurrency = (code: string) => code + '\u00a0\u00a0\u00a0/\u00a0\u00a0\u00a0' + (this.currencies.of(code) ?? code);
  readonly formatAmount = (value: number) => this.amounts.format(value);
  readonly formatZone = (timeZone: string) => {
    const city = timeZone.split('/').at(-1)!.replaceAll('_', ' ');
    const offset = new Intl.DateTimeFormat('en', { timeZone, timeZoneName: 'longOffset' })
      .formatToParts(new Date(2026, 11, 12))
      .find((part) => part.type === 'timeZoneName')?.value;
    return offset ? city + '\u00a0\u00a0\u00a0/\u00a0\u00a0\u00a0' + offset.replace('GMT', 'UTC').replace(/^UTC([+-])/, 'UTC $1') : city;
  };
  readonly email = signal('alex@studio');
  readonly invalid = computed(() => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.email()));
  readonly matcher = { isErrorState: () => this.invalid() };
  readonly valid = signal(true);
  readonly saved = signal(false);
  readonly count = signal(0);
  readonly show = signal(false);
  readonly secret = signal('StudioNorth1');
  readonly strength = signal(3);
  readonly formats = [
    { value: 'MMM d, yyyy', name: 'Dec 12, 2026' },
    { value: 'dd.MM.yyyy', name: '12.12.2026' },
    { value: 'yyyy-MM-dd', name: '2026-12-12' },
  ];
}
