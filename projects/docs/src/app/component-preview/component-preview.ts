import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Alert, AlertIconDirective } from '@ngstarter-ui/components/alert';
import { ButtonToggle, ButtonToggleGroup } from '@ngstarter-ui/components/button-toggle';
import { NumberInput } from '@ngstarter-ui/components/number-input';
import { Slider, SliderThumb } from '@ngstarter-ui/components/slider';
import { Option, Select } from '@ngstarter-ui/components/select';
import { Avatar, AvatarGroup, AvatarMore } from '@ngstarter-ui/components/avatar';
import { Badge } from '@ngstarter-ui/components/badge';
import { Button } from '@ngstarter-ui/components/button';
import { Checkbox } from '@ngstarter-ui/components/checkbox';
import { Chip } from '@ngstarter-ui/components/chips';
import { ColorSwitcher } from '@ngstarter-ui/components/color-switcher';
import { FormField, IconPrefix, IconSuffix } from '@ngstarter-ui/components/form-field';
import { Icon } from '@ngstarter-ui/components/icon';
import { Input } from '@ngstarter-ui/components/input';
import { Kbd } from '@ngstarter-ui/components/kbd';
import { MchartBar } from '@ngstarter-ui/components/micro-chart';
import { PinInput } from '@ngstarter-ui/components/pin-input';
import { ProgressBar } from '@ngstarter-ui/components/progress-bar';
import { RadioButton, RadioGroup } from '@ngstarter-ui/components/radio';
import { Segmented, SegmentedButton } from '@ngstarter-ui/components/segmented';
import { SlideToggle } from '@ngstarter-ui/components/slide-toggle';
import type { CatalogItem } from '../navigation/component-catalog';

@Component({
  selector: 'app-component-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Alert, AlertIconDirective, ButtonToggle, ButtonToggleGroup, NumberInput, Slider, SliderThumb, Option, Select,
    Avatar, AvatarGroup, AvatarMore, Badge, Button, Checkbox, Chip, ColorSwitcher,
    FormField, IconPrefix, IconSuffix, Icon, Input, Kbd, MchartBar, PinInput,
    ProgressBar, RadioButton, RadioGroup, Segmented, SegmentedButton, SlideToggle,
  ],
  templateUrl: './component-preview.html',
  styleUrl: './component-preview.scss',
})
export class ComponentPreview {
  readonly item = input.required<CatalogItem>();
  readonly fields: Record<string, string> = {
    autocomplete: 'Find a teammate', datepicker: 'Dec 13, 2026', timepicker: '09:30 AM',
    'country-select': 'United States', 'currency-select': 'USD', 'timezone-select': 'Europe / Paris',
    'date-format-select': 'DD/MM/YYYY', 'tree-select': 'Projects', 'phone-input': '+1 212 555 0123',
    'input-mask': '1234  ••••  6723', 'form-field': 'Enter a name',
  };
  readonly colors = ['#2058f6', '#935af7', '#f3728a', '#ffaf29', '#14b47a'];
}
