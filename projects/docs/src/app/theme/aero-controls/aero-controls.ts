import { ChangeDetectionStrategy, Component, signal, input } from '@angular/core';
import { Card, CardHeader, CardTitle, CardContent } from '@ngstarter-ui/components/card';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';
import { RadioButton, RadioGroup } from '@ngstarter-ui/components/radio';
import {
  RadioCard,
  RadioCardContent,
  RadioCardTitle,
  RadioCardGroup,
} from '@ngstarter-ui/components/radio-card';
import { Checkbox } from '@ngstarter-ui/components/checkbox';
import { SlideToggle } from '@ngstarter-ui/components/slide-toggle';
import { Slider, SliderThumb } from '@ngstarter-ui/components/slider';
import { Segmented, SegmentedButton } from '@ngstarter-ui/components/segmented';
import { Menu, MenuItem, MenuTrigger } from '@ngstarter-ui/components/menu';

@Component({
  selector: 'app-aero-controls',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    Button,
    Icon,
    RadioButton,
    RadioGroup,
    RadioCard,
    RadioCardContent,
    RadioCardTitle,
    RadioCardGroup,
    Checkbox,
    SlideToggle,
    Slider,
    SliderThumb,
    Segmented,
    SegmentedButton,
    Menu,
    MenuItem,
    MenuTrigger,
  ],
  templateUrl: './aero-controls.html',
  styleUrl: './aero-controls.scss',
})
export class AeroControls {
  readonly scheme = input.required<string>();
  readonly variants = [
    { label: 'Filled', mode: 'filled' },
    { label: 'Tonal', mode: 'tonal' },
    { label: 'Outline', mode: 'outlined' },
    { label: 'Text', mode: 'text' },
    { label: 'Danger', mode: 'filled' },
  ] as const;
  readonly sizes = ['sm', 'md', 'lg'] as const;
  readonly states = ['Default', 'Hover', 'Pressed', 'Keyboard focus', 'Loading', 'Disabled'];
  readonly options = [
    ['Personal', 'Only you can view this project', 'aero:lock-keyhole'],
    ['Workspace', 'Everyone in your team', 'aero:users'],
  ];
  readonly alignment = [
    'aero:align-left',
    'aero:align-center',
    'aero:align-right',
    'aero:align-justify',
  ];
  readonly zoom = signal(65);
  readonly align = signal(0);
  readonly saved = signal(false);
  readonly sort = signal('Sort by');
}
