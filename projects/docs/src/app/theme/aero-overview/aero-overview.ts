import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Avatar, AvatarGroup } from '@ngstarter-ui/components/avatar';
import { Button } from '@ngstarter-ui/components/button';
import { Calendar } from '@ngstarter-ui/components/calendar';
import { Card, CardAside, CardContent, CardHeader, CardTitle } from '@ngstarter-ui/components/card';
import { Chip } from '@ngstarter-ui/components/chips';
import { FormField, IconPrefix, Label } from '@ngstarter-ui/components/form-field';
import { Icon } from '@ngstarter-ui/components/icon';
import { Input } from '@ngstarter-ui/components/input';
import {
  List,
  ListItem,
  ListItemAvatar,
  ListItemTitle,
  ListItemLine,
  ListItemMeta,
} from '@ngstarter-ui/components/list';
import { Menu, MenuItem, MenuTrigger } from '@ngstarter-ui/components/menu';
import { MchartLine } from '@ngstarter-ui/components/micro-chart';
import { ProgressBar } from '@ngstarter-ui/components/progress-bar';
import { Segmented, SegmentedButton } from '@ngstarter-ui/components/segmented';
import { SlideToggle } from '@ngstarter-ui/components/slide-toggle';
import { Clipboard } from '@angular/cdk/clipboard';

@Component({
  selector: 'app-aero-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Avatar,
    AvatarGroup,
    Button,
    Calendar,
    Card,
    CardAside,
    CardContent,
    CardHeader,
    CardTitle,
    Chip,
    FormField,
    Icon,
    IconPrefix,
    Input,
    Label,
    List,
    ListItem,
    ListItemAvatar,
    ListItemLine,
    ListItemMeta,
    ListItemTitle,
    Menu,
    MenuItem,
    MenuTrigger,
    MchartLine,
    ProgressBar,
    RouterLink,
    Segmented,
    SegmentedButton,
    SlideToggle,
  ],
  templateUrl: './aero-overview.html',
  styleUrl: './aero-overview.scss',
})
export class AeroOverview {
  readonly preview = signal(true);
  readonly create = output();
  readonly cancel = output();
  readonly archived = input(false);
  readonly archive = output<boolean>();
  readonly exportRows = input.required<string>();
  readonly members = [
    { name: 'Olivia Chen', role: 'Design', photo: 'figma' },
    { name: 'Ethan Reed', role: 'Engineering', photo: 'linear' },
    { name: 'Clara Wells', role: 'Marketing', photo: 'vercel' },
    { name: 'Noah James', role: 'Sales', photo: 'notion' },
  ];
  readonly address = signal('olivia@studio.co');
  readonly invitations = signal<string[]>([]);
  readonly invited = computed(() => this.invitations().includes(this.address().trim()));
  readonly view = signal('List');
  readonly selectedDay = signal(new Date(2026, 11, 12));
  readonly events = [3, 17, 26].map((day) => ({ date: new Date(2026, 11, day) }));
  private readonly sampleDays = [0, 10, 18, 30, 39, 46, 57, 66, 75, 86, 92, 100];
  readonly trendPosition = (_: number, index: number) => this.sampleDays[index];
  readonly trend = [12, 28, 20, 64, 56, 69, 42, 57, 50, 83, 77, 96];
  readonly months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  readonly shared = signal(false);
  private readonly clipboard = inject(Clipboard);

  invite() {
    this.invitations.update((all) => [...all, this.address().trim()]);
  }

  share() {
    this.shared.set(this.clipboard.copy(location.href));
  }

  download() {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([this.exportRows()], { type: 'text/csv' }));
    link.download = 'deals.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
}
