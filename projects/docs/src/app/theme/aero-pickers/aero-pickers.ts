import {
  ChangeDetectionStrategy,
  Component,
  Injectable,
  signal,
  computed,
  afterNextRender,
  viewChild,
} from '@angular/core';
import { Card, CardHeader, CardTitle, CardContent } from '@ngstarter-ui/components/card';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';
import { Input } from '@ngstarter-ui/components/input';
import { FormField, IconPrefix, IconButtonSuffix, TextSuffix } from '@ngstarter-ui/components/form-field';
import {
  DateRangeInput,
  StartDate,
  EndDate,
  Calendar,
  DateRangePicker,
  DatepickerToggle,
  DatepickerToggleIcon,
} from '@ngstarter-ui/components/datepicker';
import { Timepicker, TimepickerInput, TimepickerToggle } from '@ngstarter-ui/components/timepicker';
import { Avatar, AvatarGroup } from '@ngstarter-ui/components/avatar';
import { Autocomplete, AutocompleteTrigger } from '@ngstarter-ui/components/autocomplete';
import { Chip, ChipRemove } from '@ngstarter-ui/components/chips';
import { Select, SelectTrigger, Option } from '@ngstarter-ui/components/select';
import {
  List,
  ListItem,
  ListItemAvatar,
  ListItemTitle,
  ListItemMeta,
} from '@ngstarter-ui/components/list';
import { ColorSwitcher } from '@ngstarter-ui/components/color-switcher';
import { Slider, SliderThumb } from '@ngstarter-ui/components/slider';
import {
  Tree,
  TreeNode,
  TreeNodeDef,
  TreeNodePadding,
  TreeNodeToggle,
} from '@ngstarter-ui/components/tree';
import {
  DateAdapter,
  NativeDateAdapter,
  DateRange,
  provideNativeDateAdapter,
} from '@ngstarter-ui/components/datepicker';
interface Folder {
  name: string;
  children?: Folder[];
}
@Injectable()
class AeroDateAdapter extends NativeDateAdapter {
  override getFirstDayOfWeek() {
    return 1;
  }
  override getDayOfWeekNames(style: 'long' | 'short' | 'narrow') {
    const days = super.getDayOfWeekNames(style);
    return style === 'short' ? days.map((day) => day.slice(0, 2)) : days;
  }
}
@Component({
  selector: 'app-aero-pickers',
  providers: [provideNativeDateAdapter(), { provide: DateAdapter, useClass: AeroDateAdapter }],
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
    IconPrefix,
    IconButtonSuffix,
    TextSuffix,
    DateRangeInput,
    StartDate,
    EndDate,
    Calendar,
    DateRangePicker,
    DatepickerToggle,
    DatepickerToggleIcon,
    Timepicker,
    TimepickerInput,
    TimepickerToggle,
    Avatar,
    AvatarGroup,
    Autocomplete,
    AutocompleteTrigger,
    Select,
    SelectTrigger,
    Chip,
    ChipRemove,
    Option,
    List,
    ListItem,
    ListItemAvatar,
    ListItemTitle,
    ListItemMeta,
    ColorSwitcher,
    Slider,
    SliderThumb,
    Tree,
    TreeNode,
    TreeNodeDef,
    TreeNodePadding,
    TreeNodeToggle,
  ],
  templateUrl: './aero-pickers.html',
  styleUrl: './aero-pickers.scss',
})
export class AeroPickers {
  readonly markedDates = [3, 17, 26].map(day => new Date(2026, 11, day));
  readonly start = new Date(2026, 11, 8);
  readonly range = signal<DateRange<Date> | null>(
    new DateRange(this.start, new Date(2026, 11, 12)),
  );
  readonly people = ['Olivia Chen', 'Ethan Reed', 'Clara Wells', 'Noah James'].map((name, i) => ({
    name,
    photo: 'assets/avatars/cobalt-' + ['figma', 'linear', 'vercel', 'notion'][i] + '.jpg',
  }));
  readonly chosen = signal('Ethan Reed');
  readonly assigned = signal(this.people.slice(0, 3).map((person) => person.name));
  readonly query = signal('');
  readonly filtered = computed(() =>
    this.people.filter((person) => person.name.toLowerCase().includes(this.query().toLowerCase())),
  );
  readonly teams = ['All teams', 'Design', 'Product', 'Engineering'];
  readonly selectedTeams = signal(['Design', 'Product']);
  readonly rangeFormat = { month: 'short', year: 'numeric', day: 'numeric' };
  removeTeam(item: string) {
    this.selectedTeams.update(items => items.filter(team => team !== item));
  }

  readonly team = signal('Design');
  readonly colors = [
    '#FF657D',
    '#FFA43D',
    '#FFDA5B',
    '#27C28B',
    '#2DBFD8',
    '#2058F6',
    '#9562FF',
    '#F56ABD',
  ];
  readonly color = signal<string | null>('#2058F6');
  readonly alpha = signal(100);
  readonly editTime = signal(false);
  readonly folders: Folder[] = [
    {
      name: 'Workspace',
      children: [
        { name: 'Marketing', children: [{ name: 'Campaigns' }] },
        { name: 'Product', children: [{ name: 'Roadmap' }] },
      ],
    },
  ];
  readonly children = (node: Folder) => node.children || [];
  readonly folder = signal('Campaigns');
  readonly tree = viewChild.required<Tree<Folder>>('tree');
  readonly time = signal(new Date(2026, 11, 12, 9, 30));
  readonly units = ['hours', 'minutes', 'period'];
  readonly clock = computed(() => [
    String(this.time().getHours() % 12 || 12).padStart(2, '0'),
    String(this.time().getMinutes()).padStart(2, '0'),
    this.time().getHours() >= 12 ? 'PM' : 'AM',
  ]);

  constructor() {
    afterNextRender(() => {
      this.tree().expand(this.folders[0]);
      this.tree().expand(this.folders[0].children![0]);
    });
  }
  setTime(value: unknown) {
    if (value instanceof Date && !isNaN(+value)) this.time.set(value);
  }
  step(i: number, d: number) {
    this.time.update((date) => new Date(+date + d * [60, 1, 720][i] * 60000));
  }
  setOpacity(field: HTMLInputElement) {
    const value = Math.max(0, Math.min(100, Math.round(+field.value)));
    this.alpha.set(value);
    field.value = String(value);
  }
  setColor(field: HTMLInputElement) {
    if (/^#[0-9a-f]{6}$/i.test(field.value)) this.color.set(field.value.toUpperCase());
    field.value = this.color() ?? '';
  }
  choose(day: Date) {
    const previous = this.range();
    this.range.set(
      !previous?.start || previous.end || day < previous.start
        ? new DateRange(day, null)
        : new DateRange(previous.start, day),
    );
  }
  assign(name: string) {
    this.chosen.set(name);
    if (!this.assigned().includes(name)) this.assigned.update((list) => [...list, name]);
  }
}
