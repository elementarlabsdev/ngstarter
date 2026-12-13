import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Card, CardHeader, CardTitle, CardContent } from '@ngstarter-ui/components/card';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';
import { Avatar, AvatarGroup } from '@ngstarter-ui/components/avatar';
import { Chip } from '@ngstarter-ui/components/chips';
import { KanbanBoard, KanbanItemDefDirective } from '@ngstarter-ui/components/kanban-board';
import { Segmented, SegmentedButton } from '@ngstarter-ui/components/segmented';
import {
  Timeline,
  TimelineItem,
  TimelineItemIndicatorDirective,
  TimelineTitle,
  TimelineDescription,
} from '@ngstarter-ui/components/timeline';
import { Gauge, GaugeValue } from '@ngstarter-ui/components/gauge';
import { MchartBar } from '@ngstarter-ui/components/micro-chart';
import { Calendar } from '@ngstarter-ui/components/calendar';
import { List, ListItem, ListItemTitle } from '@ngstarter-ui/components/list';
import { Input } from '@ngstarter-ui/components/input';
import { FormField } from '@ngstarter-ui/components/form-field';

@Component({
  selector: 'app-aero-reporting',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    Button,
    Icon,
    Avatar,
    AvatarGroup,
    Chip,
    KanbanBoard,
    KanbanItemDefDirective,
    Segmented,
    SegmentedButton,
    Timeline,
    TimelineItem,
    TimelineItemIndicatorDirective,
    TimelineTitle,
    TimelineDescription,
    Gauge,
    GaugeValue,
    MchartBar,
    Calendar,
    List,
    ListItem,
    ListItemTitle,
    Input,
    FormField,
  ],
  templateUrl: './aero-reporting.html',
  styleUrl: './aero-reporting.scss',
})
export class AeroReporting {
  readonly view = signal('Board');
  readonly activity = [
    ['Created a project', 'Olivia Chen'],
    ['Added two members', 'Ethan Reed'],
    ['Published a preview', 'Clara Wells'],
  ];
  readonly launch = new Date(2026, 11, 12);
  readonly events = [{ date: this.launch, title: 'Launch' }];
  readonly editing = signal<{ name: string } | null>(null);
  private targetId: number | null = null;
  private readonly users = ['figma', 'linear', 'vercel', 'notion'].map(
    (photo) => 'assets/avatars/cobalt-' + photo + '.jpg',
  );
  private task(name: string, index: number) {
    return {
      name,
      position: index + 1,
      team: ['Product', 'Marketing', 'Design', 'Web', 'Engineering', 'Design'][index % 6],
      tone: ['info', 'warning', 'review', 'info', 'success', 'review'][index % 6],
      users: Array.from({ length: 1 + index % 3 }, (_, offset) =>
        this.users[(index + index % 3 - offset) % this.users.length]),
    };
  }
  readonly columns = signal(
    ['Backlog', 'In progress', 'Completed'].map((name, id) => ({
      id,
      name,
      color: [
        'var(--ngs-status-review-dot)',
        'var(--ngs-color-primary)',
        'var(--ngs-status-success-dot)',
      ][id],
      items: [
        'Plan rollout',
        'Draft a customer email',
        'Review new icons',
        'Update pricing page',
        'Test payment flow',
        'Polish brand guide',
      ]
        .map((task, i) => this.task(task, i))
        .slice(2 * id, 2 * id + 2),
    })),
  );
  edit(target: { name: string }) {
    this.targetId = null;
    this.editing.set(target);
  }
  remove(i: number) {
    this.columns.update((cols) =>
      cols.length > 1 ? cols.filter((_, index) => index !== i) : cols,
    );
  }
  add(id: number) {
    this.view.set('Board');
    this.targetId = id;
    this.editing.set({ name: '' });
  }
  save(name: string) {
    const target = this.editing();
    if (!target || !name.trim()) return;
    if (this.targetId === null) target.name = name.trim();
    else {
      const col = this.columns().find((item) => item.id === this.targetId) ?? this.columns()[0];
      if (col) col.items.unshift(this.task(name.trim(), col.items.length));
    }
    this.columns.update((cols) => [...cols]);
    this.editing.set(null);
  }
}
