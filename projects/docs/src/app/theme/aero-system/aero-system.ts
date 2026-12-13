import {
  ChangeDetectionStrategy,
  Component,
  signal,
  input,
  output,
  linkedSignal,
} from '@angular/core';
import { Card, CardHeader, CardTitle, CardContent } from '@ngstarter-ui/components/card';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';
import { Chip } from '@ngstarter-ui/components/chips';
import { ColorSwitcher } from '@ngstarter-ui/components/color-switcher';
import { ProgressBar } from '@ngstarter-ui/components/progress-bar';
import { ProgressSpinner } from '@ngstarter-ui/components/spinner';
import { Alert, AlertTitleDirective } from '@ngstarter-ui/components/alert';
import { StepTracker, StepTrackerItem } from '@ngstarter-ui/components/step-tracker';

@Component({
  selector: 'app-aero-system',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    Button,
    Icon,
    ColorSwitcher,
    Chip,
    ProgressBar,
    ProgressSpinner,
    Alert,
    AlertTitleDirective,
    StepTracker,
    StepTrackerItem,
  ],
  templateUrl: './aero-system.html',
  styleUrl: './aero-system.scss',
})
export class AeroSystem {
  readonly details = signal(true);
  readonly scheme = input.required<string>();
  readonly switchMode = output<string>();
  readonly sent = signal(false);
  readonly selected = linkedSignal<string>(() => (this.scheme() === 'light' ? 'Light' : 'Dark'));
  readonly schemes = [
    ['Light', 'aero:sun'],
    ['Dark', 'aero:moon'],
    ['Auto', 'aero:monitor'],
  ];
  readonly colors = ['#2058F6', '#9768FC', '#D667C6', '#FA8970', '#FFBC48', '#33C59B', '#38BDE3'];
  readonly accent = signal(this.colors[0]);
  readonly steps = [
    ['Request received', 'Dec 10 at 14:05'],
    ['Identity verified', 'Dec 11 at 09:45'],
    ['Review in progress', 'Expected by Dec 14'],
    ['Account ready', 'Pending approval'],
  ];
  choose(choice: string) {
    this.selected.set(choice);
    this.switchMode.emit(
      choice === 'Auto'
        ? matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : choice.toLowerCase(),
    );
  }
}
