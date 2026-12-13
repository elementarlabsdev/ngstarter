import {
  ChangeDetectionStrategy,
  Component,
  signal,
  computed,
  output,
  viewChild,
  afterNextRender,
} from '@angular/core';
import { Card, CardHeader, CardTitle, CardContent } from '@ngstarter-ui/components/card';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';
import { Input } from '@ngstarter-ui/components/input';
import { FormField, IconPrefix } from '@ngstarter-ui/components/form-field';
import { Avatar } from '@ngstarter-ui/components/avatar';
import { Checkbox } from '@ngstarter-ui/components/checkbox';
import { Chip } from '@ngstarter-ui/components/chips';
import { DataView } from '@ngstarter-ui/components/data-view';
import { FilterBuilder } from '@ngstarter-ui/components/filter-builder';
import { Paginator } from '@ngstarter-ui/components/paginator';
import { cellRenderer, DataViewColumnDef } from '@ngstarter-ui/components/data-view';
import { FilterBuilderFieldDef, FilterBuilderGroup } from '@ngstarter-ui/components/filter-builder';
import type { PipelineRow } from '../aero-deal-cell/aero-deal-cell';
@Component({
  selector: 'app-aero-data',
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
    Avatar,
    Checkbox,
    Chip,
    DataView,
    FilterBuilder,
    Paginator,
  ],
  templateUrl: './aero-data.html',
  styleUrl: './aero-data.scss',
})
export class AeroData {
  readonly create = output();
  readonly selected = signal(true);
  readonly apply = signal(false);
  readonly grid = viewChild.required(DataView<PipelineRow>);
  readonly records = signal<PipelineRow[]>(
    Array.from({ length: 48 }, (_, id) => {
      const i = id % 4;
      const base = ['Brand refresh', 'Expansion', 'Onboarding', 'Renewal'][i];
      return {
        id,
        deal: id >= 4 && id < 8 ? base : base + ' ' + (Math.floor(id / 4) + 1),
        company: ['Figma', 'Linear', 'Vercel', 'Notion'][i],
        owner: ['Olivia Chen', 'Ethan Reed', 'Clara Wells', 'Noah James'][i],
        image: 'assets/avatars/cobalt-' + ['figma', 'linear', 'vercel', 'notion'][i] + '.jpg',
        stage: ['Review', 'Proposal', 'Won', 'Review'][i],
        updated: new Date(2026, 11, 16 - id).getTime(),
        amount: [24000, 18500, 9800, 6400][i],
      };
    }),
  );
  readonly renderers = [
    cellRenderer('pipeline', () =>
      import('../aero-deal-cell/aero-deal-cell').then((m) => m.AeroDealCell),
    ),
  ];
  readonly columns: DataViewColumnDef[] = [
    { name: 'Deal', field: 'deal', width: 280, minWidth: 205 },
    { name: 'Owner', field: 'owner', width: 292, minWidth: 180 },
    { name: 'Stage', field: 'stage', width: 210, minWidth: 140 },
    { name: 'Updated', field: 'updated', width: 221, minWidth: 145 },
    { name: 'Value', field: 'amount', width: 175, minWidth: 128 },
    {
      name: '',
      field: 'actions',
      width: 68,
      params: {
        change: (row: PipelineRow, stage: string) =>
          this.records.update((rows) =>
            rows.map((item) => (item === row ? { ...item, stage } : item)),
          ),
      },
    },
  ].map((col) => ({
    ...col,
    cellRenderer: 'pipeline',
    visible: true,
    sortable: col.field !== 'actions',
  }));
  private readonly currency = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  });
  readonly fields: FilterBuilderFieldDef[] = [
    {
      name: 'Stage',
      dataField: 'stage',
      dataType: 'array',
      lookup: { dataSource: ['Review', 'Proposal', 'Won'].map((name) => ({ id: name, name })) },
      filterOperations: ['equals'],
    },
    {
      name: 'Amount',
      dataField: 'amount',
      dataType: 'number',
      format: 'currency',
      displayWith: (value) => this.currency.format(Number(value)),
      filterOperations: ['isGreaterThen', 'equals'],
    },
  ];
  readonly rules = signal<FilterBuilderGroup[]>([
    {
      logicalOperator: 'and',
      value: [
        { value: ['stage', 'equals', 'Proposal'] },
        { value: ['amount', 'isGreaterThen', 10000] },
      ],
    },
  ]);
  readonly data = computed(() =>
    !this.apply()
      ? this.records()
      : this.records().filter((row) => this.rules().every((rule) => this.matches(row, rule))),
  );
  private matches(row: PipelineRow, group: FilterBuilderGroup): boolean {
    const results = group.value.map((item) => {
      if ('logicalOperator' in item || typeof item.value[0] !== 'string')
        return this.matches(row, item as FilterBuilderGroup);
      const [key, op, value] = item.value;
      const actual = key === 'stage' ? row.stage : row.amount;
      return op === 'isGreaterThen' ? +actual > +value : String(actual) === String(value);
    });
    return (
      !results.length ||
      (group.logicalOperator === 'or' ? results.some(Boolean) : results.every(Boolean))
    );
  }
  constructor() {
    afterNextRender(() => this.grid().api.selectOne(this.records()[5]));
  }
}
