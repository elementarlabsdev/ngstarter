import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Card, CardHeader, CardAside, CardTitle, CardContent } from '@ngstarter-ui/components/card';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';
import { Avatar } from '@ngstarter-ui/components/avatar';
import { Input } from '@ngstarter-ui/components/input';
import { FormField, IconPrefix } from '@ngstarter-ui/components/form-field';
import { RailNav, RailNavItem } from '@ngstarter-ui/components/rail-nav';
import {
  Navigation,
  NavigationItem,
  NavigationItemIconDirective,
  NavigationItemBadgeDirective,
} from '@ngstarter-ui/components/navigation';
import {
  Breadcrumbs,
  BreadcrumbItem,
  BreadcrumbSeparator,
} from '@ngstarter-ui/components/breadcrumbs';
import { TabGroup, Tab } from '@ngstarter-ui/components/tabs';
import { Stepper, Step, StepLabel } from '@ngstarter-ui/components/stepper';
import {
  Accordion,
  ExpansionPanel,
  ExpansionPanelHeader,
  ExpansionPanelTitle,
} from '@ngstarter-ui/components/expansion';
import { Tooltip } from '@ngstarter-ui/components/tooltip';
import { CdkCopyToClipboard } from '@angular/cdk/clipboard';

@Component({
  selector: 'app-aero-navigation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Card,
    CardHeader,
    CardAside,
    CardTitle,
    CardContent,
    Button,
    Icon,
    Avatar,
    Input,
    FormField,
    IconPrefix,
    RailNav,
    RailNavItem,
    Navigation,
    NavigationItem,
    NavigationItemIconDirective,
    NavigationItemBadgeDirective,
    Breadcrumbs,
    BreadcrumbItem,
    BreadcrumbSeparator,
    TabGroup,
    Tab,
    Stepper,
    Step,
    StepLabel,
    Accordion,
    ExpansionPanel,
    ExpansionPanelHeader,
    ExpansionPanelTitle,
    Tooltip,
    CdkCopyToClipboard,
  ],
  templateUrl: './aero-navigation.html',
  styleUrl: './aero-navigation.scss',
})
export class AeroNavigation {
  readonly collapsed = signal(false);
  readonly query = signal('');
  readonly active = signal('Projects');
  readonly project = signal('Brand refresh');
  readonly part = signal('Setup');
  readonly copied = signal(false);
  readonly links = [
    ['Home', 'aero:house'],
    ['Inbox', 'aero:inbox'],
    ['Projects', 'aero:folders'],
    ['Calendar', 'aero:calendar-days'],
    ['People', 'aero:users'],
    ['Reports', 'aero:chart-pie'],
    ['Settings', 'aero:settings'],
  ];
  readonly sections = [
    ['General', 'Change your name and profile photo.'],
    ['Notifications', 'Choose how you receive updates.'],
    ['Billing', 'Manage payment methods.'],
  ];
  readonly panel = [
    ['Introduction', 'aero:book-open'],
    ['Setup', 'aero:settings-2'],
    ['API reference', 'aero:code'],
    ['Examples', 'aero:blocks'],
  ];
}
