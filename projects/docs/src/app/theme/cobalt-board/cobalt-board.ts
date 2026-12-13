import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NumberInput } from '@ngstarter-ui/components/number-input';
import { AlertActionDirective, AlertCloseDirective, Alert, AlertIconDirective, AlertTitleDirective } from '@ngstarter-ui/components/alert';
import { Avatar, AvatarGroup, AvatarMore } from '@ngstarter-ui/components/avatar';
import { Button } from '@ngstarter-ui/components/button';
import { Card, CardAside, CardContent, CardHeader, CardTitle } from '@ngstarter-ui/components/card';
import { DataView, DataViewColumnDef } from '@ngstarter-ui/components/data-view';
import { Checkbox } from '@ngstarter-ui/components/checkbox';
import { Chip } from '@ngstarter-ui/components/chips';
import { EmptyState, EmptyStateTitle, EmptyStateContent } from '@ngstarter-ui/components/empty-state';
import { Error as FieldError, FormField, Hint, IconPrefix, TextPrefix, TextSuffix, Label } from '@ngstarter-ui/components/form-field';
import { Icon } from '@ngstarter-ui/components/icon';
import { Input } from '@ngstarter-ui/components/input';
import { Menu, MenuItem, MenuTrigger } from '@ngstarter-ui/components/menu';
import { Navigation, NavigationItem, NavigationItemIconDirective, NavigationItemBadgeDirective } from '@ngstarter-ui/components/navigation';
import { Paginator } from '@ngstarter-ui/components/paginator';
import { ProgressBar } from '@ngstarter-ui/components/progress-bar';
import { RadioButton, RadioGroup } from '@ngstarter-ui/components/radio';
import { Segmented, SegmentedButton } from '@ngstarter-ui/components/segmented';
import { Option, Select, SelectTrigger } from '@ngstarter-ui/components/select';
import { SlideToggle } from '@ngstarter-ui/components/slide-toggle';
import { Slider, SliderThumb } from '@ngstarter-ui/components/slider';
import { Cell, CellDef, ColumnDef, HeaderCell, HeaderCellDef, HeaderRow, HeaderRowDef, Row, RowDef, Table } from '@ngstarter-ui/components/table';
import { Tab, TabGroup } from '@ngstarter-ui/components/tabs';
import { Tooltip } from '@ngstarter-ui/components/tooltip';

@Component({
  selector: 'app-cobalt-board',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AlertActionDirective, AlertCloseDirective, Alert, AlertIconDirective, AlertTitleDirective, Avatar, AvatarGroup, AvatarMore, Button, Card, CardAside, CardContent,
    CardHeader, CardTitle, Cell, CellDef, Checkbox, Chip, ColumnDef, DataView, EmptyState, EmptyStateContent, EmptyStateTitle,
    FieldError, FormField, HeaderCell, HeaderCellDef, HeaderRow, HeaderRowDef, Hint, Icon, IconPrefix, Input,
    Label, Menu, MenuItem, MenuTrigger, Navigation, NavigationItem, NavigationItemIconDirective, Option, Paginator,
    ProgressBar, RadioButton, RadioGroup, RouterLink, Row, RowDef, Segmented, SegmentedButton, Select, SlideToggle,
    NavigationItemBadgeDirective, NumberInput, SelectTrigger, TextPrefix, TextSuffix, Slider, SliderThumb, Tab, TabGroup, Table, Tooltip,
  ],
  styleUrl: './cobalt-board.scss',
  templateUrl: './cobalt-board.html',
})
export class CobaltBoard {
  readonly section = input.required<string>();
  readonly create = output();
  readonly overview = computed(() => this.section() === 'overview');
  readonly owner = signal(0);
  readonly draft = signal('Brand refresh');
  readonly company = signal('Figma');
  readonly amount = signal<number | null | undefined>(24000);
  readonly editorVisible = signal(true);
  readonly feedbackPage = signal(1);
  readonly status = signal('Changes saved');
  readonly action = signal('New deal');

  editDraft(duplicate = false) {
    this.action.set(duplicate ? 'Duplicate deal' : 'Edit deal');
    this.draft.set(duplicate ? 'Brand refresh (copy)' : 'Brand refresh');
    this.editorVisible.set(true);
  }

  readonly submitted = output<{ name: string; company: string; amount: number }>();

  submitDraft() {
    const amount = this.amount();
    if (!amount || amount < 0) return;
    this.submitted.emit({ name: this.draft().trim(), company: this.company().trim(), amount });
  }

  readonly sizes = ['lg', 'md', 'sm'] as const;
  readonly people = [
    { name: 'Alex Morgan', image: 'figma', role: 'Owner', tone: 'success' },
    { name: 'Sam Rivera', image: 'linear', role: 'Editor', tone: 'review' },
    { name: 'Jordan Lee', image: 'vercel', role: 'Viewer', tone: 'info' },
    { name: 'Taylor Chen', image: 'notion', role: 'Editor', tone: 'review' },
  ] as const;
  readonly messages = [
    ['positive', 'checkmark-circle', 'Import complete', '24 deals added to your pipeline.'],
    ['informative', 'info', 'New version', 'Refresh to load the latest changes.'],
    ['notice', 'warning', 'Storage nearly full', 'Only 2 GB of space left.'],
    ['negative', 'dismiss-circle', 'Upload failed', 'Check your connection and try again.'],
  ];
  readonly directory = [...this.people];
  readonly directoryColumns: DataViewColumnDef[] = [
    { name: 'Member', field: 'name', visible: true },
    { name: 'Role', field: 'role', visible: true },
  ];
  readonly columns = ['member', 'role'];
  readonly page = signal(0);
  readonly rows = computed(() => this.people.slice(this.page() * 2, this.page() * 2 + 2));
  readonly email = signal('alex@');
  readonly emailMatcher = { isErrorState: () => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.email()) };
  readonly progress = signal(68);
  readonly notifyEmail = signal(false);
  readonly notifySms = signal(true);
  readonly view = signal('Week');
  readonly saved = signal(false);
  readonly search = signal('');
  readonly matching = computed(() => this.people.filter(p => p.name.toLowerCase().includes(this.search().toLowerCase().trim())));
}
