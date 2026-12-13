import { afterRenderEffect, ChangeDetectionStrategy, Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormField as SignalFormField, form } from '@angular/forms/signals';
import { Button } from '@ngstarter-ui/components/button';
import { Card } from '@ngstarter-ui/components/card';
import { Chip } from '@ngstarter-ui/components/chips';
import { ResizeObserverService } from '@ngstarter-ui/components/core';
import {
  cellRenderer,
  DataView,
  DataViewCellRendererDef,
  DataViewColumnDef
} from '@ngstarter-ui/components/data-view';
import { FormField, IconPrefix } from '@ngstarter-ui/components/form-field';
import { Icon } from '@ngstarter-ui/components/icon';
import { Input } from '@ngstarter-ui/components/input';
import { Menu, MenuItem, MenuTrigger } from '@ngstarter-ui/components/menu';
import { PageEvent, Paginator } from '@ngstarter-ui/components/paginator';
import { Layout, LayoutContent, LayoutFooter, LayoutHeader, LayoutSubheader } from '@ngstarter-ui/components/layout';
import { Option, Select, SelectValueDef } from '@ngstarter-ui/components/select';
import { Toolbar } from '@ngstarter-ui/components/toolbar';
import { STAFF_MEMBERS, STAFF_STATUSES, StaffMember, StaffStatus } from './staff-data';

@Component({
  selector: 'app-dataview-layout',
  imports: [
    Button,
    Card,
    Chip,
    DataView,
    FormField,
    Icon,
    IconPrefix,
    Input,
    Menu,
    MenuItem,
    MenuTrigger,
    Option,
    Paginator,
    Layout,
    LayoutContent,
    LayoutFooter,
    LayoutHeader,
    SignalFormField,
    Select,
    LayoutSubheader,
    SelectValueDef,
    Toolbar
  ],
  templateUrl: './dataview-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './dataview-layout.scss'
})
export class DataViewLayout {
  private readonly resizeObserver = inject(ResizeObserverService);
  private readonly grid = viewChild.required(DataView, { read: ElementRef<HTMLElement> });
  private readonly gridSize = signal({ width: 0, height: 0 });
  readonly headerHeight = 48;
  readonly selectionWidth = 60;
  readonly rowHeight = computed(() => {
    // Leave room for the gap below the pinned header.
    const available = this.gridSize().height - this.headerHeight - 8;
    return Math.max(48, Math.min(60, Math.floor(available / this.pageSize())));
  });

  constructor() {
    afterRenderEffect(onCleanup => {
      const subscription = this.resizeObserver.observe(this.grid().nativeElement).subscribe(([entry]) => {
        this.gridSize.set(entry.contentRect);
      });
      onCleanup(() => subscription.unsubscribe());
    });
  }

  readonly staffTypes = signal(['Permanent staff', 'Contractors', 'Hourly staff', 'Interns']);
  readonly favorite = signal(false);
  readonly filtersOpen = signal(false);
  readonly positions = computed(() => [...new Set(this.staffMembers().map(member => member.position))].sort());
  readonly statuses = signal(STAFF_STATUSES);
  readonly pageSize = signal(10);
  readonly pageIndex = signal(0);

  readonly staffType = form(signal<string | null>(null));
  readonly position = form(signal<string | null>(null));
  readonly status = form(signal<StaffStatus['id'][]>([]));
  readonly search = form(signal(''));

  private readonly staffTypeValue = this.staffType().value;
  private readonly positionValue = this.position().value;
  private readonly statusValue = this.status().value;
  readonly searchValue = this.search().value;
  readonly hasFilters = computed(() => !!(this.staffTypeValue() || this.positionValue() || this.statusValue().length));

  private readonly columns = [
    {
      name: 'Staff Name',
      field: 'name',
      cellRenderer: 'staffName',
      width: 192,
      sortable: true
    },
    {
      name: 'Staff ID',
      field: 'id',
      width: 108,
      sortable: true
    },
    {
      name: 'Position',
      field: 'position',
      width: 160,
      sortable: true
    },
    {
      name: 'Hire Date',
      field: 'hireDate',
      width: 128,
      sortable: true
    },
    {
      name: 'Agreement',
      field: 'agreement',
      width: 98,
      sortable: true
    },
    {
      name: 'Hire Type',
      field: 'hireType',
      width: 90,
      sortable: true
    },
    {
      name: 'Salary Rate',
      field: 'salaryRate',
      width: 100,
      sortable: true
    },
    {
      name: 'Status',
      field: 'status',
      cellRenderer: 'staffStatus',
      width: 110,
      sortable: true,
      valueGetter: (status: StaffStatus) => status.label
    },
    {
      name: '',
      field: 'actions',
      cellRenderer: 'staffActions',
      width: 50,
      sortable: false,
      resizable: false,
      withColumnSettings: false,
    }
  ] satisfies DataViewColumnDef[];

  private readonly columnsWidth = this.columns.reduce((sum, column) => sum + column.width, 0);
  private readonly wideTable = computed(() => this.gridSize().width >= this.columnsWidth + this.selectionWidth);

  // Use the same proportions above the minimum width and horizontal scrolling below it.
  readonly columnDefs = computed<DataViewColumnDef[]>(() => this.wideTable()
    ? this.columns.map(column => ({ ...column, width: (column.width / this.columnsWidth * 100) + '%' }))
    : this.columns
  );

  readonly cellRenderers = signal<DataViewCellRendererDef[]>([
    cellRenderer('staffName', () => import('./renderers/staff-name-cell/staff-name-cell.renderer').then(c => c.StaffNameCellRenderer)),
    cellRenderer('staffStatus', () => import('./renderers/staff-status-cell/staff-status-cell.renderer').then(c => c.StaffStatusCellRenderer)),
    cellRenderer('staffActions', () => import('./renderers/staff-actions-cell/staff-actions-cell.renderer').then(c => c.StaffActionsCellRenderer))
  ]);

  readonly staffMembers = signal<StaffMember[]>(STAFF_MEMBERS);
  readonly filteredStaff = computed(() => {
    const query = this.searchValue().trim().toLowerCase();
    const staffType = this.staffTypeValue();
    const position = this.positionValue();
    const statusIds = this.statusValue();

    return this.staffMembers().filter(member => {
      const matchesQuery = !query || [
        member.id,
        member.name,
        member.position,
        member.hireType,
        member.status.label
      ].some(value => value.toLowerCase().includes(query));
      const matchesStaffType = !staffType
        || staffType === 'Permanent staff' && member.hireType === 'Salary'
        || staffType === 'Contractors' && member.hireType === 'Contact'
        || staffType === 'Hourly staff' && member.hireType === 'Hourly'
        || staffType === 'Interns' && member.hireType === 'Intern';
      const matchesPosition = !position || member.position === position;
      const matchesStatus = statusIds.length === 0 || statusIds.includes(member.status.id);

      return matchesQuery && matchesStaffType && matchesPosition && matchesStatus;
    });
  });

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  resetPage(): void {
    this.pageIndex.set(0);
  }
}
