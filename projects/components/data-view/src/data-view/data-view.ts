import {
  AfterViewInit,
  booleanAttribute,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed, contentChild, DestroyRef, effect, ElementRef, forwardRef,
  inject, Injector,
  input,
  model,
  NgZone,
  OnInit,
  output, PLATFORM_ID, signal, TemplateRef, untracked,
  viewChild
} from '@angular/core';
import {
  Table, TableDataSource
} from '@ngstarter-ui/components/table';
import {
  EmptyState,
  EmptyStateContent,
  EmptyStateIcon
} from '@ngstarter-ui/components/empty-state';
import { Icon } from '@ngstarter-ui/components/icon';
import { Alert } from '@ngstarter-ui/components/alert';
import {
  DataViewInterface,
  DataViewAPI,
  DataViewCellRendererDef,
  DataViewColumnDef,
  DataViewColumnarSource,
  DataViewDatasource,
  DataViewGetRowsParams,
  DataViewRowModelType,
  DataViewRowSelectionEvent, DATA_VIEW, DataViewState, DataViewPinAlign, DataViewRowId, DataViewSelectionScope, DataViewSelectionState, DataViewFilterModel, DataViewColumnFilter, DataViewViewState, DataViewSavedView,
} from '../types';
import { DataViewSelection } from '../selection';
import { ColumnarQueryResult, ColumnarRows, runColumnarQuery } from '../columnar-data';
import { columnWindow, sameRange, verticalScrollRange } from '../viewport';
import { dataViewFilterLabel, matchesDataViewFilter, normalizeDataViewFilter, normalizeDataViewFilters } from '../filters';
import { DataViewColumnFilterDialog } from '../column-filter-dialog/column-filter-dialog';
import { Chip, ChipSet, ChipRemove } from '@ngstarter-ui/components/chips';
import { normalizeDataViewState, normalizeDataViewSavedViews } from '../view-state';
import { DataViewSavedViewDialog } from '../saved-view-dialog/saved-view-dialog';
import { FormsModule } from '@angular/forms';
import { FormField } from '@ngstarter-ui/components/form-field';
import { Select, Option } from '@ngstarter-ui/components/select';
import { Toolbar, ToolbarItem, ToolbarSpacer } from '@ngstarter-ui/components/toolbar';
import { PageEvent, Paginator } from '@ngstarter-ui/components/paginator';
import { SortDirective, SortHeader, Sort } from '@ngstarter-ui/components/sort';
import { SortDirection } from '@ngstarter-ui/components/sort';
import { isPlatformBrowser, NgComponentOutlet, NgStyle, NgTemplateOutlet, DOCUMENT } from '@angular/common';
import { DataViewEmptyDataDirective } from '../data-view-empty-data.directive';
import { DataViewEmptyFilterResultsDirective } from '../data-view-empty-filter-results.directive';
import { DataViewActionBarDirective } from '../data-view-action-bar.directive';
import { DataViewActionBar } from '../data-view-action-bar/data-view-action-bar';
import { Checkbox, CheckboxChange } from '@ngstarter-ui/components/checkbox';
import { ScrollbarArea } from '@ngstarter-ui/components/scrollbar-area';
import { BlockLoader, BlockLoaderContainerDirective } from '@ngstarter-ui/components/block-loader';
import { ProgressSpinner } from '@ngstarter-ui/components/spinner';
import { Skeleton } from '@ngstarter-ui/components/skeleton';
import { Button } from '@ngstarter-ui/components/button';
import { Menu, MenuItem, MenuTrigger, MenuDivider, MenuContent } from '@ngstarter-ui/components/menu';
import { Dialog } from '@ngstarter-ui/components/dialog';
import { DataViewColumnSettingsDialog, ColumnSettingsDialogResult } from './column-settings-dialog/column-settings-dialog';
import { DATA_VIEW_CONFIG } from '../config';
import { fromEvent, takeUntil, finalize, take, timer, Subject, merge } from 'rxjs';

let nextDataViewId = 0;

@Component({
  selector: 'ngs-data-view',
  exportAs: 'ngsDataView',
  imports: [
    Checkbox,
    SortHeader,
    SortDirective,
    NgComponentOutlet,
    NgTemplateOutlet,
    Paginator,
    ScrollbarArea,
    NgStyle,
    EmptyState,
    EmptyStateIcon,
    EmptyStateContent,
    Icon,
    Alert,
    Chip, ChipSet, ChipRemove,
    FormsModule, FormField, Select, Option, Toolbar, ToolbarItem, ToolbarSpacer,
    BlockLoader,
    BlockLoaderContainerDirective,
    ProgressSpinner,
    Skeleton,
    Button,
    Menu,
    MenuItem,
    MenuTrigger,
    MenuDivider,
    MenuContent,
  ],
  templateUrl: './data-view.html',
  styleUrl: './data-view.scss',
  providers: [
    {
      provide: DATA_VIEW,
      useExisting: forwardRef(() => DataView),
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs-data-view',
    '[class.highlight-header]': 'highlightHeader()',
    '[class.pinned-header]': 'stickyHeader()',
    '[class.hover-rows]': 'hoverRows()',
    '[class.is-loading]': 'blockingLoading()',
    '[class.embedded]': 'embedded()',
    '[class.has-horizontal-scroll]': 'hasHorizontalScroll()',
    '[class.is-browser]': 'isBrowser()',
    '[class.allow-row-click-selection]': 'allowSingleRowSelectionByClick()',
    '[style.--ngs-data-view-header-height.px]': 'headerHeight()',
    '[style.--ngs-data-view-selection-column-width.px]': 'selectionWidth()',
    '[class.is-auto-height]': 'autoHeight()',
    '[style.--ngs-data-view-rows-height.px]': 'effectiveDataLength() * rowHeight()',
  }
})
export class DataView<T> implements OnInit, AfterViewInit, DataViewInterface<T> {
  protected readonly gridId = `ngs-data-view-${nextDataViewId++}`;
  ariaLabel = input('Data table');
  readonly rowActivated = output<T>();
  protected activeCell = signal({ row: 0, column: 0 });
  private _selectionAnchor = 0;
  protected logicalColumns = computed(() => [
    ...(this.withSelection() ? ['__selection'] : []), ...this.pinnedLeftColumns().map(c => c.field),
    ...this.centerColumns().map(c => c.field), ...this.pinnedRightColumns().map(c => c.field),
    ...(this.actionBarTemplateRef ? ['__actions'] : [])
  ]);
  protected activeCellId = computed(() => {
    const active = this.activeCell(); const field = this.logicalColumns()[active.column];
    const { start, end } = this.visibleRange();
    return field && active.row >= start && active.row < end && this.renderedColumnFields().has(field)
      ? this.cellId(active.row, field) : null;
  });
  protected ariaRowCount = computed(() => this.rowModelType() === 'serverSide'
    ? this._serverCountKnown() ? this._serverSideRowCount() + 1 : -1 : this.effectivePaginatorLength() + 1);
  private _cdr = inject(ChangeDetectorRef);
  private _destroyRef = inject(DestroyRef);
  private _platformId = inject(PLATFORM_ID);
  private _ngZone = inject(NgZone);
  private _doc = inject(DOCUMENT);
  private _config = inject(DATA_VIEW_CONFIG, { optional: true });
  private _elRef = inject<ElementRef<HTMLElement>>(ElementRef as any);
  private _dialog = inject(Dialog);

  private _isDestroyed = false;

  private _requestId = 0;
  private _lastRequestKey: string | null = null;
  private _lastDatasource: DataViewDatasource | null = null;
  private _lastRowModelType: DataViewRowModelType | null = null;
  private _pendingRequestCleanup: (() => void) | null = null;
  private _refreshTrigger = signal(0);
  private _completedRefresh = 0;
  private _serverSideRowCount = signal(0);
  private _serverCountKnown = signal(false);
  private _serverPageEnd: number | null = null;
  private _manualOrder = signal<string[] | null>(null);
  private _manualVisibility = signal<Record<string, boolean>>({});
  private _hasDataOnServer = signal<boolean | undefined>(undefined);

  private _internalLoading = signal(false);
  readonly error = signal<string | null>(null);
  readonly refreshing = computed(() => this._internalLoading() && this.loaded());
  readonly loadStatus = computed(() => this.error() ? 'error' : this._internalLoading()
    ? (this.loaded() ? 'refreshing' : 'loading') : this.loaded() ? 'ready' : 'idle');
  readonly loadError = output<unknown>();
  protected blockingLoading = computed(() => this.loading() || (this._internalLoading() && !this.loaded()));
  sortState = model<Sort>({ active: '', direction: '' });
  columnFilters = model<DataViewFilterModel>({});
  withSavedViews = input(this._config?.withSavedViews ?? false, { transform: booleanAttribute });
  savedViews = model<DataViewSavedView[]>([]);
  viewStorageKey = input<string | null>(null);
  private _activeViewId = signal<string | null>(null);
  readonly activeViewId = this._activeViewId.asReadonly();
  readonly viewStorageError = signal<string | null>(null);
  readonly stateChanged = output<DataViewViewState>();
  readonly viewApplied = output<DataViewSavedView | null>();
  private _initialFullState: DataViewViewState | null = null;
  private _storageReady = signal(false);
  protected dirtyView = computed(() => {
    const view = this.savedViews().find(v => v.id === this.activeViewId());
    return !!view && JSON.stringify(normalizeDataViewState(view.state, this.normalizedColumns()))
      !== JSON.stringify(normalizeDataViewState(this.getState(), this.normalizedColumns()));
  });
  protected normalizedFilters = computed(() => {
    const filters = normalizeDataViewFilters(this.columnFilters());
    for (const field of Object.keys(filters)) {
      const column = this.columnDefsByField().get(field);
      if (!column) {
        delete filters[field];
        continue;
      }
      const type = ('filter' in column ? column.filter : this.defaultColDef().filter)?.type;
      if (type && type !== filters[field].type) throw new Error(`Filter type must be ${type}`);
    }
    return filters;
  });
  protected activeFilters = computed(() => Object.entries(this.normalizedFilters()).map(([field, filter]) => {
    const column = this.normalizedColumns().find(c => c.field === field);
    const detail = filter.type === 'enum' ? filter.values.map(value => column?.filter?.options?.find(o => o.value === value)?.label ?? value).join(', ') : dataViewFilterLabel(filter);
    return { field, label: `${column?.name ?? field}: ${detail}` };
  }));
  protected _isFiltering = signal(false);
  protected _isSorting = signal(false);

  private _emptyDataRef = contentChild(DataViewEmptyDataDirective);
  protected _emptyFilterResults = contentChild(DataViewEmptyFilterResultsDirective);
  protected _actionBarRef = contentChild(DataViewActionBarDirective);
  protected _actionBarComp = contentChild(DataViewActionBarDirective, { read: DataViewActionBar });
  private _table = viewChild<Table<T>>('table');
  private _ngsSort = viewChild(SortDirective);
  private _internalPaginator = viewChild(Paginator);
  // Optional external paginator passed from parent. If provided, it overrides the internal one.
  paginator = input<Paginator | null>(null);
  private readonly internalPaginator = viewChild(Paginator);

  private _dataSource = new TableDataSource<T>([]);

  private _scrollbarArea = viewChild(ScrollbarArea);

  columnDefs = input<DataViewColumnDef[]>([]);
  private readonly columnDefsByField = computed(() =>
    new Map(this.columnDefs().map(column => [column.field, column])),
  );
  defaultColDef = input<Partial<DataViewColumnDef>>(this._config?.defaultColDef ?? {});
  data = input<T[]>([]);
  columnarSource = input<DataViewColumnarSource | null>(null);
  private readonly _columnarRowKeys = new WeakMap<object, number>();
  private readonly _columnarRows = computed(() => {
    const source = this.columnarSource();
    return source && this.rowModelType() === 'clientSide'
      ? new ColumnarRows<T>(source, this._columnarRowKeys) : null;
  });
  private readonly _columnarResult = signal<{ rows: ColumnarRows<T>; result: ColumnarQueryResult } | null>(null);
  datasource = input<DataViewDatasource | null>(null);
  private readonly defaultRowHeight = this._config?.rowHeight ?? 50;
  rowHeight = input(this.defaultRowHeight, { transform: (v: any) => parseInt(v, 10) || this.defaultRowHeight });
  // Leave the CSS token in control unless the consumer supplied a height.
  headerHeight = input(this._config?.headerHeight, {
    transform: (value: unknown) => {
      const pixels = Number.parseFloat(String(value));
      return Number.isFinite(pixels) && pixels > 0 ? pixels : this._config?.headerHeight;
    },
  });
  bufferRows = input(this._config?.bufferRows ?? 10, { transform: (v: any) => parseInt(v, 10) || this._config?.bufferRows || 10 });
  withSelection = input(false, {
    transform: booleanAttribute
  });
  highlightHeader = input(false, {
    transform: booleanAttribute
  });
  rowModelType = input<DataViewRowModelType>('clientSide');
  autoHeight = input(this._config?.autoHeight ?? false, {
    transform: booleanAttribute
  });
  stickyHeader = input(this._config?.stickyHeader ?? true, {
    transform: booleanAttribute
  });
  withPagination = input(this._config?.withPagination ?? false, {
    transform: booleanAttribute
  });
  bodyScroll = input(false, {
    transform: booleanAttribute
  });
  pageSizeOptions = input<number[]>(this._config?.pageSizeOptions ?? [5, 10, 20]);
  showFirstLastButtons = input(this._config?.showFirstLastButtons ?? false, {
    transform: booleanAttribute
  });
  paginatorAriaLabel = input<string>('');
  pageSize = model<number>(this._config?.pageSize ?? 10);
  pageIndex = model<number>(0);
  snapshot = input<DataViewState[] | null>(null);
  withColumnSettings = input(false, { transform: booleanAttribute });
  embedded = input(this._config?.embedded ?? false, { transform: booleanAttribute });
  rowSelection = input<'single' | 'multiple'>(this._config?.rowSelection ?? 'multiple');
  getRowId = input<((row: T) => DataViewRowId) | null>(null);
  selectionScope = input<DataViewSelectionScope>('filtered');
  allowSingleRowSelectionByClick = input(this._config?.allowSingleRowSelectionByClick ?? false, { transform: booleanAttribute });
  selectionWidth = input(this._config?.selectionWidth ?? 60, { transform: (v: any) => parseInt(v, 10) || this._config?.selectionWidth || 60 });
  minColumnWidth = input(this._config?.minColumnWidth ?? 50, { transform: (v: any) => parseInt(v, 10) || this._config?.minColumnWidth || 40 });

  private _scrollAnchor: { physical: number; logical: number; scale: number } | null = null;
  private _scrollTop = signal(0);
  private _scrollLeft = signal(0);
  protected readonly viewportHeight = signal(0);
  private _viewportWidth = signal(0);
  protected loaded = signal(false);
  protected isBrowser = signal(false);

  protected hoveredRowIndex = signal<number | null>(null);

  private _initialViewState = signal<DataViewState[]>([]);

  // Resize and Pin state
  private _manualWidths = signal<Record<string, DataViewColumnDef['width'] | undefined>>({});
  private _manualPinned = signal<Record<string, { pinned: boolean, pinAlign: DataViewPinAlign } | undefined>>({});
  private _isResizing = signal(false);
  private _resizeLineLeft = signal(0);

  protected isResizing() { return this._isResizing(); }
  protected resizeLineLeft() { return this._resizeLineLeft(); }

  private _normalizeWidth(width?: string | number): string | undefined {
    if (width === null || width === undefined || width === '') return undefined;
    const sWidth = String(width);
    return /^\d+$/.test(sWidth) ? `${sWidth}px` : sWidth;
  }

  private readonly orderedColumnDefs = computed(() => {
    const defs = this.columnDefs();
    const order = this._manualOrder();
    if (!order) return defs;
    const columns = new Map(this.columnDefsByField());
    const ordered: DataViewColumnDef[] = [];
    for (const field of order) {
      const column = columns.get(field);
      if (!column) continue;
      ordered.push(column);
      columns.delete(field);
    }
    ordered.push(...columns.values());
    return ordered;
  });

  protected normalizedColumns = computed(() => {
    const overrides = this._manualWidths();
    const pinOverrides = this._manualPinned();
    const visibility = this._manualVisibility();
    const defaultColDef = this.defaultColDef() || {};

    return this.orderedColumnDefs().map(col => {
      const mergedCol = {
        ...defaultColDef,
        ...col
      };
      const overrideWidth = overrides[mergedCol.field];
      const pinOverride = pinOverrides[mergedCol.field];
      const visibleOverride = visibility[mergedCol.field];
      const width = this._normalizeWidth(overrideWidth ?? mergedCol.width ?? mergedCol.minWidth);
      const flex = (overrideWidth ? undefined : mergedCol.flex) ?? (width ? undefined : 1);
      const pinned = pinOverride ? pinOverride.pinned : mergedCol.pinned;
      const pinAlign = pinOverride ? pinOverride.pinAlign : mergedCol.pinAlign;
      return {
        ...mergedCol,
        visible: visibleOverride ?? mergedCol.visible ?? true,
        width,
        flex,
        pinned,
        pinAlign: pinned && !pinAlign ? 'start' : pinAlign
      };
    });
  });

  protected isSortingEnabled = computed(() => {
    return this.normalizedColumns().some(col => col.sortable);
  });

  protected pinnedLeftColumns = computed(() => this.normalizedColumns().filter(c => c.visible && c.pinned && c.pinAlign === 'start'));
  protected pinnedRightColumns = computed(() => this.normalizedColumns().filter(c => c.visible && c.pinned && c.pinAlign === 'end'));
  protected centerColumns = computed(() => this.normalizedColumns().filter(c => c.visible && !c.pinned));

  protected leftPinnedWidth = computed(() => {
    let width = 0;
    if (this.withSelection()) {
      width += this.selectionWidth();
    }
    width += this.pinnedLeftColumns().reduce((acc, col) => acc + (col.width ? parseInt(col.width, 10) : (col.flex ? 150 : 0)), 0);
    return width;
  });

  protected leftPinnedWidthStyles = computed(() => {
    return {
      'width.px': this.leftPinnedWidth(),
      'min-width.px': this.leftPinnedWidth()
    };
  });

  protected rightPinnedWidth = computed(() => {
    let width = 0;
    width += this.pinnedRightColumns().reduce((acc, col) => acc + (col.width ? parseInt(col.width, 10) : (col.flex ? 150 : 0)), 0);
    if (this.actionBarTemplateRef) width += this.actionBarWidth();
    return width;
  });

  protected rightPinnedWidthStyles = computed(() => {
    return {
      'width.px': this.rightPinnedWidth(),
      'min-width.px': this.rightPinnedWidth()
    };
  });

  private readonly centerLayout = computed(() => {
    const columns = this.centerColumns();
    const viewport = this._viewportWidth();
    const offsets = new Float64Array(columns.length + 1);
    const fieldIndexes = new Map<string, number>();
    // Keep automatic columns legible in narrow grids. Explicit and resized widths take precedence.
    const autoWidth = Math.max(this.minColumnWidth(), Math.min(112, viewport || 112));
    let baseWidth = 0;
    let flex = 0;
    columns.forEach((column, index) => {
      fieldIndexes.set(column.field, index);
      const width = column.width ? this.fixedCenterWidth(column.width, viewport) : autoWidth;
      offsets[index + 1] = width;
      baseWidth += width;
      if (!column.width) flex += column.flex ?? 1;
    });

    const remaining = Math.max(0, (viewport || (flex ? 300 : 0)) - baseWidth);
    columns.forEach((column, index) => {
      const extra = column.width || !flex ? 0 : remaining * (column.flex ?? 1) / flex;
      offsets[index + 1] += offsets[index] + extra;
    });
    return { offsets, fieldIndexes };
  });

  protected readonly centerWidth = computed(() => {
    const offsets = this.centerLayout().offsets;
    return Math.max(offsets[offsets.length - 1], this._viewportWidth());
  });
  private readonly centerRange = computed(() => columnWindow(
    this.centerLayout().offsets,
    Math.abs(this._scrollLeft()),
    this._viewportWidth() || 300,
  ), { equal: sameRange });
  protected readonly visibleCenterColumns = computed(() => {
    const { start, end } = this.centerRange();
    return this.centerColumns().slice(start, end);
  });
  protected readonly centerWindowOffset = computed(() => this.centerLayout().offsets[this.centerRange().start]);
  private readonly columnIndexes = computed(() => new Map(this.logicalColumns().map((field, index) => [field, index + 1])));
  private readonly renderedColumns = computed(() => [
    ...(this.withSelection() ? ['__selection'] : []),
    ...this.pinnedLeftColumns().map(column => column.field),
    ...this.visibleCenterColumns().map(column => column.field),
    ...this.pinnedRightColumns().map(column => column.field),
    ...(this.actionBarTemplateRef ? ['__actions'] : []),
  ]);
  private readonly renderedColumnFields = computed(() => new Set(this.renderedColumns()));

  protected centerColumnWidth(field: string): number {
    const { offsets, fieldIndexes } = this.centerLayout();
    const index = fieldIndexes.get(field)!;
    return offsets[index + 1] - offsets[index];
  }

  private fixedCenterWidth(width: string, viewport: number): number {
    const value = parseFloat(width);
    if (width.endsWith('%') && viewport) return Math.max(40, value * viewport / 100);
    if (width.endsWith('rem') || width.endsWith('em')) {
      const element = width.endsWith('rem') ? this._doc.documentElement : this._elRef.nativeElement;
      const fontSize = Number.parseFloat(this._doc.defaultView?.getComputedStyle(element).fontSize ?? '');
      return Math.max(40, value * (fontSize || 16));
    }
    return Math.max(40, value || 0);
  }

  protected onColumnResizeStart(event: MouseEvent, col: any) {
    if (!this.isBrowser() || !col?.resizable || event.button !== 0 || this._isResizing()) return;
    event.preventDefault();
    event.stopPropagation();

    const target = event.currentTarget as HTMLElement;
    const startWidth = this.columnPixelWidth(col);
    const pinned = col.pinAlign === 'end' ? this.pinnedRightColumns() : this.pinnedLeftColumns();
    const pinnedIndex = col.pinned ? pinned.findIndex(column => column.field === col.field) : -1;
    const nextCol = pinnedIndex >= 0 ? pinned[pinnedIndex + 1] : undefined;
    const nextColStartWidth = nextCol ? this.columnPixelWidth(nextCol) : 0;

    const gridRoot = this._elRef.nativeElement.querySelector('.grid-root') as HTMLElement;
    const hostRect = gridRoot.getBoundingClientRect();
    const handleRect = (target as HTMLElement).getBoundingClientRect();
    const borderLeft = gridRoot.clientLeft || 0;
    const scrollbarArea = this._scrollbarArea();
    const initialScrollLeft = (!col.pinned && scrollbarArea) ? scrollbarArea.scrollableContentRef().nativeElement.scrollLeft : 0;

    const startX = event.clientX;
    this._resizeLineLeft.set(handleRect.right - hostRect.left - borderLeft);
    this._isResizing.set(true);

    const rightPinnedWidth = this.rightPinnedWidth();
    const maxLineLeft = hostRect.width - borderLeft - rightPinnedWidth;
    const leftPinnedWidth = this.leftPinnedWidth();
    const minLineLeft = leftPinnedWidth;

    let moved = false;
    let resizedWidth = startWidth;
    const colStartInHost = (handleRect.right - startWidth) - hostRect.left - borderLeft + initialScrollLeft;

    this._ngZone.runOutsideAngular(() => {
      const mouseMove$ = fromEvent<MouseEvent>(this._doc, 'mousemove', { capture: true });
      const mouseUp$ = fromEvent<MouseEvent>(this._doc, 'mouseup', { capture: true });
      const blur$ = fromEvent<FocusEvent>(window, 'blur');
      const dragStart$ = fromEvent<DragEvent>(window, 'dragstart');
      const selectStart$ = fromEvent<Event>(window, 'selectstart');

      const stopResize$ = new Subject<void>();

      // Prevent native drag and selection
      dragStart$.pipe(takeUntil(stopResize$)).subscribe(e => e.preventDefault());
      selectStart$.pipe(takeUntil(stopResize$)).subscribe(e => e.preventDefault());

      // Fix cursor for the whole document and block interactions
      const originalCursor = this._doc.body.style.cursor;
      this._doc.body.style.cursor = 'col-resize';
      this._doc.body.style.userSelect = 'none';
      const overlay = this._doc.createElement('div');
      overlay.style.position = 'fixed';
      overlay.style.top = '0';
      overlay.style.left = '0';
      overlay.style.width = '100%';
      overlay.style.height = '100%';
      overlay.style.zIndex = '9999';
      overlay.style.cursor = 'col-resize';
      this._doc.body.appendChild(overlay);

      const endResize = () => {
        stopResize$.next();
        stopResize$.complete();
        this._doc.body.style.cursor = originalCursor;
        this._doc.body.style.userSelect = '';
        if (overlay.parentNode) {
          overlay.parentNode.removeChild(overlay);
        }

        if (moved) {
          // More aggressive click suppression
          const clickSub = fromEvent<MouseEvent>(this._doc, 'click', { capture: true })
            .pipe(
              takeUntil(timer(50)),
              take(1)
            )
            .subscribe(clickEvent => {
              clickEvent.stopImmediatePropagation();
              clickEvent.preventDefault();
            });
        }

        this._ngZone.run(() => {
          this._isResizing.set(false);

          if (moved) {
            const widths: Record<string, DataViewColumnDef['width']> = { ...this._manualWidths(), [col.field]: `${resizedWidth}px` };
            if (nextCol) widths[nextCol.field] = `${nextColStartWidth - (resizedWidth - startWidth)}px`;
            this._manualWidths.set(widths);
          }

        });
      };

      merge(mouseUp$, blur$).pipe(
        take(1)
      ).subscribe(e => {
        if (e instanceof MouseEvent) {
          e.stopImmediatePropagation();
          e.preventDefault();
        }
        endResize();
      });

      mouseMove$.pipe(
        takeUntil(stopResize$)
      ).subscribe(e => {
        if (!this._isResizing()) return;

        const dx = e.clientX - startX;
        if (Math.abs(dx) > 2) moved = true;

        const minWidthVal = col.minWidth !== undefined ? parseInt(col.minWidth, 10) : this.minColumnWidth();
        const maxWidthVal = col.maxWidth !== undefined ? parseInt(col.maxWidth, 10) : Infinity;

        // 1. Initial width based on mouse movement
        let newWidth = Math.round(startWidth + dx);

        // 2. Constraints for the column itself
        newWidth = Math.max(minWidthVal, Math.min(maxWidthVal, newWidth));

        // 3. Constraint by next column (if exists, e.g. in pinned sections)
        if (nextCol) {
          const nextMinWidth = nextCol.minWidth !== undefined ? parseInt(String(nextCol.minWidth), 10) : this.minColumnWidth();
          const maxPossibleWidth = (startWidth + nextColStartWidth) - nextMinWidth;
          if (newWidth > maxPossibleWidth) {
            newWidth = maxPossibleWidth;
          }
        }

        // 4. Final check on newWidth
        newWidth = Math.max(minWidthVal, newWidth);

        const isCenterCol = !col.pinned;
        const isLeftPinned = col.pinned && col.pinAlign !== 'end';
        const isRightPinned = col.pinned && col.pinAlign === 'end';

        this._ngZone.run(() => {
          // Update line position with latest scroll
          const currentScrollLeft = (!col.pinned && scrollbarArea) ? scrollbarArea.scrollableContentRef().nativeElement.scrollLeft : 0;
          let lineLeft = colStartInHost + newWidth - (col.pinned ? 0 : currentScrollLeft);

          const hostWidth = hostRect.width - borderLeft;
          // Visual clamping: stop the line at viewport/pinned boundaries
          if (isCenterCol) {
            lineLeft = Math.max(minLineLeft, Math.min(maxLineLeft, lineLeft));
          } else if (isLeftPinned) {
            lineLeft = Math.max(0, Math.min(maxLineLeft, lineLeft));
          } else if (isRightPinned) {
            lineLeft = Math.max(minLineLeft, Math.min(hostWidth, lineLeft));
          }

          this._resizeLineLeft.set(lineLeft);

          resizedWidth = newWidth;
        });
      });
    });
  }

  private readonly clientRowCount = computed(() => {
    const rows = this._columnarRows();
    if (rows) return this.columnarOrder(rows)?.length ?? rows.length;
    this._dsRenderTick();
    return this._dataSource.filteredData.length;
  });
  private readonly rawClientRowCount = computed(() => this._columnarRows()?.length ?? this.data().length);

  private readonly pageOffset = computed(() =>
    this.rowModelType() === 'clientSide' && this.withPagination() ? this.pageIndex() * this.pageSize() : 0,
  );

  protected readonly effectiveDataLength = computed(() => {
    if (this.rowModelType() === 'serverSide') {
      this._dsRenderTick();
      return this._dataSource.data.length;
    }
    const count = this.clientRowCount();
    return this.withPagination() ? Math.max(0, Math.min(this.pageSize(), count - this.pageOffset())) : count;
  });
  protected readonly effectivePaginatorLength = computed(() =>
    this.rowModelType() === 'serverSide' ? this._serverSideRowCount() : this.clientRowCount(),
  );
  protected readonly paginatorLengthKnown = computed(() =>
    this.rowModelType() !== 'serverSide' || this._serverCountKnown(),
  );

  private readonly scrollRange = computed(() =>
    verticalScrollRange(this.effectiveDataLength() * this.rowHeight(), this.viewportHeight()),
  );
  protected readonly spacerHeight = computed(() => this.scrollRange().spacerHeight);

  protected readonly visibleRange = computed(() => {
    const top = Math.min(this._scrollTop(), this.scrollRange().logicalMax);
    const height = this.viewportHeight();
    const rowHeight = this.rowHeight();
    const buffer = Math.max(0, this.bufferRows());
    return {
      start: Math.max(0, Math.floor(top / rowHeight) - buffer),
      end: Math.min(this.effectiveDataLength(), Math.ceil((top + height) / rowHeight) + buffer),
    };
  }, { equal: sameRange });

  private readonly rowTranslation = computed(() =>
    this.visibleRange().start * this.rowHeight() - Math.min(this._scrollTop(), this.scrollRange().logicalMax),
  );
  protected readonly pinnedTranslation = computed(() => `translate3d(0, ${this.rowTranslation()}px, 0)`);
  protected readonly centerTranslation = computed(() => `translate3d(${-this._scrollLeft()}px, ${this.rowTranslation()}px, 0)`);
  protected readonly headerTranslation = computed(() => `translate3d(${-this._scrollLeft()}px, 0, 0)`);

  protected readonly visibleRows = computed(() => {
    this._dsRenderTick();
    this._refreshTrigger();
    const { start, end } = this.visibleRange();
    const length = this.effectiveDataLength();
    return Array.from({ length: end - start }, (_, offset) => {
      const index = start + offset;
      const item = this.rowAt(index)!;
      return {
        item,
        key: this.rowKey(item),
        index,
        top: offset * this.rowHeight(),
        isLast: index === length - 1,
      };
    });
  });

  private columnarOrder(rows: ColumnarRows<T>): Uint32Array | undefined {
    const query = this._columnarResult();
    return query?.rows === rows ? query.result.indexes : undefined;
  }

  private rowAt(index: number, offset = this.pageOffset()): T | undefined {
    if (this.rowModelType() === 'serverSide') return this._dataSource.data[index];
    const position = index + offset;
    if (index < 0 || position >= this.clientRowCount()) return undefined;
    const rows = this._columnarRows();
    if (!rows) return this._dataSource.sortedData[position];
    return rows.at(this.columnarOrder(rows)?.[position] ?? position);
  }

  displayedColumns = computed((): string[] => {
    const displayedColumns = this
      .normalizedColumns()
      .filter(colDef => colDef.visible)
      .map(colDef => colDef.field);

    if (this.withSelection()) {
      displayedColumns.unshift('selection');
    }

    if (this.actionBarTemplateRef) {
      displayedColumns.push('__actionBar');
    }

    return [...displayedColumns];
  });

  protected isSelectionSticky = computed(() => {
    if (!this.withSelection()) {
      return false;
    }
    return this.normalizedColumns().some(col => col.pinned && (col.pinAlign === 'start' || !col.pinAlign));
  });

  protected hasHorizontalScroll = computed(() => {
    return this.centerWidth() > this._viewportWidth() + 1;
  });

  protected dataSource = computed(() => {
    return this._dataSource;
  });

  private _syncEffect = effect(() => {
    const data = this.data();
    const columnar = this._columnarRows();
    const search = this.search().trim().toLowerCase();
    const filters = this.normalizedFilters();
    const rowModelType = this.rowModelType();
    const refreshTriggerValue = this._refreshTrigger();
    untracked(() => this.beginRowModel(rowModelType));
    if (rowModelType === 'serverSide' || columnar) {
      return;
    }
    untracked(() => {
      this._dataSource.data = data.filter(row => Object.entries(filters).every(([field, filter]) => matchesDataViewFilter(this.getNestedValue(row, field), filter)));
      if (rowModelType === 'clientSide') {
        this._dataSource.filter = search;
      }
      this.emitLoadEnd(refreshTriggerValue);
    });
  });

  private _previousColumnarRows: ColumnarRows<T> | null = null;
  private readonly _columnarEffect = effect((onCleanup) => {
    const rows = this._columnarRows();
    if (rows !== this._previousColumnarRows) {
      this._previousColumnarRows = rows;
      this._columnarResult.set(null);
      if (!rows && this.rowModelType() === 'clientSide') {
        this.error.set(null);
        this._internalLoading.set(false);
      }
    }
    if (!rows) return;
    const query = rows.query(this._debouncedSearch().trim().toLowerCase(), this.normalizedFilters(), this.sortState());
    const refresh = this._refreshTrigger();
    untracked(() => {
      this.error.set(null);
      const complete = (result: ColumnarQueryResult | null) => {
        this._columnarResult.set(result ? { rows, result } : null);
        this._internalLoading.set(false);
        this.emitLoadEnd(refresh);
      };
      if (!query || !isPlatformBrowser(this._platformId)) {
        complete(null);
        return;
      }

      this._internalLoading.set(true);
      const fail = (error: unknown) => {
        this.error.set(error instanceof Error ? error.message : 'Could not query the columnar data');
        this.loadError.emit(error);
        this._internalLoading.set(false);
        this.emitLoadEnd(refresh);
      };
      try {
        onCleanup(runColumnarQuery(query, complete, fail));
      } catch (error) {
        fail(error);
      }
    });
  });

  private _loadDataEffect = effect(() => {
    const datasource = this.rowModelType() === 'serverSide' ? this.datasource() : null;
    if (!this._isDestroyed && datasource !== this._lastDatasource) {
      this._lastDatasource = datasource;
      this._lastRequestKey = null;
      untracked(() => {
        this._hasDataOnServer.set(undefined);
        this.resetServerCount();
        if (this.selection.hasValue()) this.unselectAll();
      });
    }
    if (!datasource || this._isDestroyed) {
      untracked(() => { this.cancelPendingRequest(); this._internalLoading.set(false); this._lastRequestKey = null; });
      return;
    }

    const pIndex = this.pageIndex();
    const pSize = this.pageSize();
    const search = this._debouncedSearch()?.trim() || '';
    const columnFilters = this.normalizedFilters();

    // Capture sort params outside untracked but avoid triggering when sort is null due to @if toggling
    const sort = this.sortState();
    const sortActive = sort.active;
    const sortDirection = sort.direction;
    const sortModel = sortActive ? [{ colId: sortActive, sort: (sortDirection as any) || '' }] : [];

    const refreshTriggerValue = this._refreshTrigger();

    // Build a stable request key to avoid refetch loops when the view toggles (e.g. empty state removes ngsSort)
    const requestKey = JSON.stringify([pIndex, pSize, sortModel, search, columnFilters, refreshTriggerValue]);
    if (this._lastRequestKey === requestKey) {
      return; // no meaningful params change — skip triggering a new request
    }

    // Special case: if sort was active and now is undefined because component was removed from DOM,
    // but we ARE loading or in a state where we expect it to come back, we might want to wait.
    // However, the requestKey should handle it. If sortActive becomes undefined, requestKey changes.

    const previousQuery = this._lastRequestKey ? JSON.parse(this._lastRequestKey) : null;
    const isFilterRequest = previousQuery && (previousQuery[3] !== search || JSON.stringify(previousQuery[4]) !== JSON.stringify(columnFilters));
    const isSortRequest = previousQuery && JSON.stringify(previousQuery[2]) !== JSON.stringify(sortModel);
    const resetCount = !previousQuery || isFilterRequest || previousQuery[1] !== pSize;
    this._lastRequestKey = requestKey;

    untracked(() => {
      if (resetCount) this.resetServerCount();
      this.cancelPendingRequest();
      const currentRequestId = ++this._requestId;
      const controller = new AbortController();
      let settled = false;
      let dispose: void | (() => void) | { unsubscribe(): void };
      this._pendingRequestCleanup = () => {
        controller.abort();
        if (typeof dispose === 'function') dispose(); else if (dispose && typeof dispose.unsubscribe === 'function') dispose.unsubscribe();
      };
      if (isFilterRequest) {
        this._isFiltering.set(true);
      }
      if (isSortRequest) {
        this._isSorting.set(true);
      }
      this._internalLoading.set(true);
      this.error.set(null);
      const params: DataViewGetRowsParams = {
        signal: controller.signal,
        columnFilters,
        startRow: pIndex * pSize,
        endRow: (pIndex + 1) * pSize,
        page: pIndex,
        pageSize: pSize,
        sortModel,
        filterModel: search,
        successCallback: (rows: any[], lastRow?: number) => {
          this._ngZone.run(() => {
            if (settled || controller.signal.aborted || this._isDestroyed || currentRequestId !== this._requestId) return;
            settled = true;
            // Keep the previous total with its rows until a refreshed result replaces them.
            if (previousQuery && previousQuery[5] !== refreshTriggerValue) this.resetServerCount();
            this.updateServerPagination(pIndex, pSize, rows.length, lastRow);
            this._dataSource.data = rows;
            if (rows.length || this._serverSideRowCount() > 0) {
              this._hasDataOnServer.set(true);
            } else if (!search && !Object.keys(columnFilters).length) {
              this._hasDataOnServer.set(false);
            }
            this.loaded.set(true);
            this._internalLoading.set(false);
            this._isFiltering.set(false);
            this._isSorting.set(false);
            this.emitLoadEnd(refreshTriggerValue);
            this._cdr.markForCheck();
          });
        },
        failCallback: (error?: unknown) => {
          this._ngZone.run(() => {
            if (settled || controller.signal.aborted || this._isDestroyed || currentRequestId !== this._requestId) return;
            settled = true;
            this.error.set(error instanceof Error ? error.message : typeof error === 'string' ? error : 'Could not load records. Please try again.');
            this.loadError.emit(error);
            this.loaded.set(true);
            this._internalLoading.set(false);
            this._isFiltering.set(false);
            this._isSorting.set(false);
            this.emitLoadEnd(refreshTriggerValue);
            this._cdr.markForCheck();
          });
        }
      };
      this._ngZone.runOutsideAngular(() => {
        try { dispose = datasource.getItems(params); } catch (error) { params.failCallback(error); }
      });
    });
  });

  private _dsRenderTick = signal(0);
  private _connectEffect = effect((onCleanup) => {
    const ds = this.dataSource();
    const sub = ds.connect().subscribe(() => {
      // bump a signal to re-compute derived values depending on sortedData
      this._dsRenderTick.update(v => v + 1);
      untracked(() => this._cdr.markForCheck());
    });
    onCleanup(() => sub.unsubscribe());
  });

  cellRenderers = input<DataViewCellRendererDef[]>([]);
  loading = input(false, {
    transform: booleanAttribute
  });
  hoverRows = input(false, {
    transform: booleanAttribute
  });
  search = model<string>('');
  private _debouncedSearch = signal('');

  private _debounceSearchEffect = effect((onCleanup) => {
    const search = this.search();
    if (this._columnarRows()) {
      this._isFiltering.set(false);
    } else if (this.rowModelType() === 'clientSide') {
      this._isFiltering.set(true);
    }
    const timeout = setTimeout(() => {
      untracked(() => {
        this._debouncedSearch.set(search);
        if (this.rowModelType() === 'clientSide') {
          this._isFiltering.set(false);
        }
      });
    }, 300);
    onCleanup(() => clearTimeout(timeout));
  });
  emptyIcon = input('fluent:document-search-24-regular');
  emptyText = input('There are no data to display');
  emptyFilterResultsIcon = input('fluent:search-info-24-regular');
  private readonly defaultFilterMessage = 'No data matching the filter "{{ search }}"';
  emptyFilterResultsText = input(this.defaultFilterMessage);

  protected interpolatedEmptyFilterResultsText = computed(() => {
    const text = this.emptyFilterResultsText();
    if (!this.search().trim() && text === this.defaultFilterMessage) {
      return 'No data matches the selected filters.';
    }
    return text.replace('{{ search }}', () => this.search());
  });

  protected _isLoading = computed(() => (this.loading() || this._internalLoading() || this._isFiltering()));
  protected shouldRenderGrid = computed(() => this.loaded() || this._isLoading());

  protected injector = inject(Injector);
  protected selection = new DataViewSelection<T>(row => this.rowKey(row));

  private rowKey(row: T): unknown {
    return this.getRowId()?.(row) ?? (typeof row === 'object' && row !== null
      ? this._columnarRowKeys.get(row) ?? row : row);
  }
  private _selectionTick = signal(0);
  private _selectedScope: DataViewSelectionScope = 'filtered';
  private _selectedSearch = '';
  private _selectedFilters: DataViewFilterModel = {};
  protected cellRenderersMap = new Map<string, any>();
  protected loadingCellRenderers = signal(false);

  readonly rowSelectionChanged = output<DataViewRowSelectionEvent<T>>();
  readonly selectionChanged = output<T[]>();
  readonly selectionStateChanged = output<DataViewSelectionState<T>>();
  readonly allRowsSelectionChanged = output<boolean>();
  readonly sortChange = output<Sort>();
  readonly loadEnd = output<void>();
  readonly refreshEnd = output<void>();

  get api(): DataViewAPI<T> {
    return {
      search: (value: string): void => {
        this.search.set(value);
      },
      selectAll: (scope?: DataViewSelectionScope): void => {
        this.selectAll(scope);
      },
      unselectAll: (): void => {
        this.unselectAll();
      },
      selectOne: (row: T): void => {
        this.selectOne(row);
      },
      isSelected: (row: T): boolean => {
        return this.isSelected(row);
      },
      hasSelected: (): boolean => {
        return this.hasSelected();
      },
      refresh: (): void => {
        this.refresh();
      },
      getSnapshot: (): DataViewState[] => {
        return this.getSnapshot();
      },
      scrollToRow: index => this.scrollToRow(index),
      getSelection: () => this.getSelection(),
      setColumnFilter: (field, filter) => this.setColumnFilter(field, filter),
      clearFilters: () => this.clearFilters(),
      getState: () => this.getState(), setState: state => this.setState(state),
      saveView: (name, id) => this.saveView(name, id), applyView: id => this.applyView(id),
      renameView: (id, name) => this.renameView(id, name), deleteView: id => this.deleteView(id)
    }
  }

  refresh(): void {
    // The refresh counter already changes the request key. Keep the previous query for pagination.
    this._refreshTrigger.update(v => v + 1);
  }

  private emitLoadEnd(refresh: number): void {
    if (refresh === this._completedRefresh) {
      this.loadEnd.emit();
    } else {
      this._completedRefresh = refresh;
      this.refreshEnd.emit();
    }
  }

  get noFilteredResults(): boolean {
    const dataSource = this.dataSource();
    const isClientSide = this.rowModelType() === 'clientSide';
    const rawDataLength = isClientSide ? this.rawClientRowCount() : (dataSource.data?.length ?? 0);
    const currentlyEmpty = rawDataLength === 0;

    // During client-side filtering, immediately show empty state if filtered data is empty,
    // to avoid a short flash of an empty table before debounce takes effect.
    if (isClientSide && (this._isFiltering() || this.hasFilterValue)) {
      const filteredEmpty = this.clientRowCount() === 0;
      if (filteredEmpty) {
        return true;
      }
    }

    if (this._isLoading() || this.loadingCellRenderers()) {
      // For serverSide, while loading the first time (when we don't know yet if we have data),
      // we show the table (potentially for skeletons) instead of empty state.
      if (this.rowModelType() === 'serverSide' && this._hasDataOnServer() === undefined) {
        return false;
      }

      // If we are already in an empty state (data is empty and no previous data was confirmed on server),
      // keep showing it during loading/filtering to avoid flashing the table headers/structure.
      if (currentlyEmpty && !this.isBrowser()) {
        return true;
      }
      return false;
    }

    if (this.rowModelType() === 'serverSide' && this._hasDataOnServer() === undefined) {
      return false;
    }

    return this.isNoData || this.isNoResults;
  }

  protected get isNoResults(): boolean {
    if (this.error()) return false;
    const dataSource = this.dataSource();
    const isClientSide = this.rowModelType() === 'clientSide';
    const dataLength = dataSource.data?.length ?? 0;

    if (isClientSide) {
      return this.clientRowCount() === 0 && (this.hasFilterValue || this._isSorting());
    }

    if (this.rowModelType() === 'serverSide') {
      const loadingTransition = this._isLoading() && this._hasDataOnServer() === true;
      // If we have 0 data, but loading is in progress (and we don't know if there will be data), we show skeletons, so isNoResults should be false
      if (this._isLoading() && this._hasDataOnServer() === undefined) {
        return false;
      }
      return dataLength === 0 && (this.hasFilterValue || this._isSorting() || loadingTransition) && this._hasDataOnServer() !== false;
    }

    return false;
  }

  protected get isNoData(): boolean {
    if (this.error()) return false;
    const dataSource = this.dataSource();
    const isClientSide = this.rowModelType() === 'clientSide';
    const rawDataLength = isClientSide ? this.rawClientRowCount() : (dataSource.data?.length ?? 0);
    const dataLength = dataSource.data?.length ?? 0;

    if (isClientSide) {
      return rawDataLength === 0 && !this.hasFilterValue && !this._isSorting();
    }

    if (this.rowModelType() === 'serverSide') {
      if (this._isLoading() && this._hasDataOnServer() === undefined) {
        return false;
      }
      return dataLength === 0 && !this.hasFilterValue && !this._isSorting() && this._hasDataOnServer() === false;
    }

    return false;
  }

  get actionBarTemplateRef(): TemplateRef<any> | undefined {
    return this._actionBarRef()?.templateRef;
  }

  protected actionBarWidth = computed(() => {
    return this._actionBarComp()?.width() ?? this._actionBarRef()?.width() ?? 100;
  });

  protected get emptyTemplateRef(): TemplateRef<any> {
    return this._emptyDataRef()?.templateRef as TemplateRef<any>;
  }

  protected get emptyFilterResultsTemplateRef(): TemplateRef<any> {
    return this._emptyFilterResults()?.templateRef as TemplateRef<any>;
  }

  protected get hasFilterValue(): boolean {
    return !!this.search().trim() || Object.keys(this.normalizedFilters()).length > 0;
  }

  getNestedValue(item: any, path: string): any {
    if (!item || !path) {
      return null;
    }

    if (!path.includes('.') || this._columnarRowKeys.has(item)) {
      return item[path];
    }

    return path.split('.').reduce((obj, key) => obj?.[key], item);
  }

  constructor() {
    effect(() => {
      const length = this.effectiveDataLength(); const columns = this.logicalColumns().length;
      untracked(() => {
        const active = this.activeCell(); const row = Math.max(0, Math.min(active.row, length - 1));
        const column = Math.max(0, Math.min(active.column, columns - 1));
        if (row !== active.row || column !== active.column) this.activeCell.set({ row, column });
      });
    });
    let lastState = '';
    effect(() => {
      const state = this.getState(); const key = JSON.stringify(state);
      if (key !== lastState) { lastState = key; untracked(() => this.stateChanged.emit(state)); }
    });
    let loadedStorageKey: string | null | undefined;
    let initialSavedViews: DataViewSavedView[] | undefined;
    effect(() => {
      const key = this.viewStorageKey(); const browser = this.isBrowser();
      if (!browser || key === loadedStorageKey) return;
      const switchingKey = loadedStorageKey !== undefined;
      loadedStorageKey = key;
      untracked(() => {
        this._storageReady.set(false);
        this.viewStorageError.set(null);
        initialSavedViews ??= this.savedViews();
        let views = initialSavedViews;
        let activeId: string | null = null;
        try {
          const raw = key ? this.viewStorage()?.getItem(key) : null;
          if (raw) {
            const payload = JSON.parse(raw);
            if (payload.version !== 1) throw new Error('Unsupported saved view format');
            views = normalizeDataViewSavedViews(payload.views, this.normalizedColumns());
            if (views.some(view => view.id === payload.activeViewId)) activeId = payload.activeViewId;
          }
        } catch (error) {
          this.viewStorageError.set(error instanceof Error ? error.message : 'Could not restore saved views');
        }
        this.savedViews.set(views);
        if (activeId || (switchingKey && this.activeViewId())) this.applyView(activeId);
        this._storageReady.set(!!key && !this.viewStorageError());
      });
    });
    effect(() => {
      const key = this.viewStorageKey(); const ready = this._storageReady();
      const views = this.savedViews(); const activeViewId = this.activeViewId();
      if (!key || !ready) return;
      untracked(() => {
        try { this.viewStorage()?.setItem(key, JSON.stringify({ version: 1, views, activeViewId })); }
        catch (error) { this.viewStorageError.set(error instanceof Error ? error.message : 'Could not save views'); }
      });
    });
    let previousSearch: string | undefined;
    effect(() => {
      const search = JSON.stringify([this.search().trim(), this.normalizedFilters()]);
      if (previousSearch !== undefined && previousSearch !== search) {
        untracked(() => {
          this.pageIndex.set(0); this.resetScroll();
          if (this.selection.allMatching && this._selectedScope === 'filtered') this.unselectAll();
        });
      }
      previousSearch = search;
    });
    effect(() => {
      this._dsRenderTick();
      const length = this.effectivePaginatorLength();
      const size = Math.max(1, this.pageSize());
      const index = this.pageIndex();
      if (this.rowModelType() === 'clientSide' && this.withPagination()) {
        const lastPage = Math.max(0, Math.ceil(length / size) - 1);
        if (index > lastPage || index < 0) untracked(() => {
          this.pageIndex.set(Math.max(0, Math.min(index, lastPage))); this.resetScroll();
        });
      }
    });
    let previousRowId = this.getRowId();
    let previousColumnar: ColumnarRows<T> | null = null;
    effect(() => {
      const key = this.getRowId();
      const mode = this.rowSelection();
      const columnar = this._columnarRows();
      let rows: T[] | null = null;
      if (!columnar) {
        this._dsRenderTick();
        rows = this.rowModelType() === 'clientSide' ? this.data() : this._dataSource.data;
      }
      untracked(() => {
        let changed = false;
        if (columnar !== previousColumnar || key !== previousRowId) {
          this.selection.clear(); changed = true; previousRowId = key; previousColumnar = columnar;
        }
        if (mode === 'single' && (this.selection.allMatching || this.selection.size > 1)) {
          const first = this.selection.selected[0]; this.selection.clear(); if (first) this.selection.select(first); changed = true;
        }
        if ((rows && this.selection.hasValue() && this.selection.reconcile(rows, this.rowModelType() === 'clientSide')) || changed) this.emitSelection();
      });
    });

    this._destroyRef.onDestroy(() => {
      this._isDestroyed = true;
      this.cancelPendingRequest();
    });

    // Reactively bind scroll-sync and ResizeObserver to the current ScrollbarArea,
    // to work correctly with conditional rendering (empty state / table)
    effect((onCleanup) => {
      const scrollbarArea = this._scrollbarArea();
      const isBrowser = this.isBrowser();
      if (!scrollbarArea || !isBrowser || this._isDestroyed) {
        return;
      }

      const centerEl = scrollbarArea.scrollableContentRef().nativeElement as HTMLElement;

      const measure = () => {
        this.viewportHeight.set(centerEl.clientHeight);
        this._viewportWidth.set(centerEl.clientWidth);
        this._syncScrolls(centerEl);
      };
      untracked(measure);
      const scrollHandler = () => this._syncScrolls(centerEl);
      let resizeFrame = 0;
      const observer = new ResizeObserver(() => {
        if (resizeFrame) return;
        resizeFrame = requestAnimationFrame(() => {
          resizeFrame = 0;
          measure();
        });
      });
      this._ngZone.runOutsideAngular(() => {
        centerEl.addEventListener('scroll', scrollHandler, { passive: true });
        observer.observe(centerEl);
      });
      onCleanup(() => {
        centerEl.removeEventListener('scroll', scrollHandler);
        observer.disconnect();
        cancelAnimationFrame(resizeFrame);
      });
    });

    effect(() => {
      const sort = this._ngsSort();
      const state = this.sortState();
      const columnar = this._columnarRows();
      if (sort && !this._isDestroyed && this.rowModelType() !== 'serverSide') {
        untracked(() => {
          sort.active.set(state.active); sort.direction.set(state.direction);
          this._dataSource.sort = columnar ? null : sort;
        });
      }
    });

    effect(() => {
      const active = this.paginator() ?? this.internalPaginator(); const length = this.effectivePaginatorLength();
      const index = this.pageIndex(); const size = this.pageSize();
      const lengthKnown = this.paginatorLengthKnown();
      const withPagination = this.withPagination();
      if (active && withPagination) untracked(() => {
        active.length = length; active.pageIndex = index; active.pageSize = size;
        active.lengthKnown = lengthKnown;
      });
    });

    // Sync external paginator page events with internal page state when provided
    effect((onCleanup) => {
      const ext = this.paginator();
      if (ext) {
        const sub = ext.page.subscribe(event => this.onPageChange(event));
        onCleanup(() => {
          sub.unsubscribe();
          ext.lengthKnown = ext.lengthKnownInput() ?? true;
        });
      }
    });

    effect(() => {
      this.dataSource().sortingDataAccessor = (item: any, property) => {
        const columnDef = this.columnDefs().find(colDef => colDef.field === property);

        if (columnDef) {
          if (columnDef.valueGetter) {
            return columnDef.valueGetter(this.getNestedValue(item, property));
          }
        }

        switch (property) {
          default: {
            return this.getNestedValue(item, property);
          }
        }
      };
    });

    effect(() => {
      // Force table to re-render when column definitions change
      // to avoid "Could not find column" errors when using signals
      this.columnDefs();
      this.displayedColumns();
      untracked(() => {
        this.table?.renderRows();
        // CdkTable uses _cacheColumnDefs internally, but it's private.
        // renderRows should trigger it if definitions changed.
      });
    });

    effect(() => {
      this.hoveredRowIndex();
      this._syncHoverState();
    });
  }

  ngOnDestroy() {
    this._isDestroyed = true;
    this.cancelPendingRequest();
    this._dataSource.disconnect();
  }

  ngOnInit() {
    this._initialFullState = this.getState();
    this._initialViewState.set(this.columnDefs().map(col => ({
      field: col.field,
      visible: col.visible ?? true,
      width: col.width,
      pinned: !!col.pinned,
      pinAlign: col.pinned ? col.pinAlign : undefined
    })));

    const snapshot = this.snapshot();
    if (snapshot) {
      this.applyState(snapshot);
    }

    if (this.rowModelType() !== 'serverSide') {
      this.loaded.set(true);
    }
    if (this.rowModelType() === 'serverSide' && this._dataSource.data.length === 0) {
      this._internalLoading.set(true);
    }

    if (this.cellRenderers().length === 0) {
      return;
    }

    this.loadingCellRenderers.set(true);
    const components = this.cellRenderers().map(cellRenderer => cellRenderer.component());
    Promise.all(components).then(components => {
      components.forEach((component: any, index: number) => {
        this.cellRenderersMap.set(this.cellRenderers()[index].cellRenderer, component)
      });
      this.loadingCellRenderers.set(false);
      this._cdr.detectChanges();
    }).catch(() => {
      this.loadingCellRenderers.set(false);
      this._cdr.detectChanges();
    });
  }

  ngAfterViewInit() {
    this.isBrowser.set(isPlatformBrowser(this._platformId));
    this._cdr.detectChanges();
  }

  protected syncHeaderScroll(header: HTMLElement): void {
    // Browser focus navigation can scroll the clipped header independently.
    const delta = header.scrollLeft;
    if (!delta) return;
    const body = this._scrollbarArea()?.scrollableContentRef().nativeElement;
    if (!body) return;
    header.scrollLeft = 0;
    body.scrollLeft += delta;
    this._scrollLeft.set(body.scrollLeft);
  }

  private _syncScrolls(source: HTMLElement): void {
    const physical = source.scrollTop;
    const { physicalMax, logicalMax, scale } = this.scrollRange();
    const anchor = this._scrollAnchor;
    if (anchor?.physical !== physical || anchor.scale !== scale) this._scrollAnchor = null;
    this._scrollTop.set(this._scrollAnchor?.logical ??
      (physical >= physicalMax ? logicalMax : Math.min(logicalMax, physical * scale)));
    this._scrollLeft.set(source.scrollLeft);
  }

  private setLogicalScrollTop(scroller: HTMLElement, offset: number): void {
    const { logicalMax, scale } = this.scrollRange();
    const logical = Math.max(0, Math.min(offset, logicalMax));
    scroller.scrollTop = logical / scale;
    // Preserve the exact logical position when the compressed scroll offset rounds to a pixel.
    this._scrollAnchor = { physical: scroller.scrollTop, logical, scale };
    this._scrollTop.set(logical);
  }

  /** Scrolls to a zero-based row in the current sorted/filtered page. */
  scrollToRow(index: number): void {
    const scroller = this._scrollbarArea()?.scrollableContentRef().nativeElement;
    const count = this.effectiveDataLength();
    if (!scroller || !count || !Number.isFinite(index)) return;
    const row = Math.max(0, Math.min(Math.trunc(index), count - 1));
    this.setLogicalScrollTop(scroller, row * this.rowHeight());
  }

  private _syncHoverState() {
    // if (!isPlatformBrowser(this._platformId)) return;
    //
    // this._ngZone.runOutsideAngular(() => {
    //   const rows = Array.from(document.querySelectorAll('.ngs-data-view .grid-row'));
    //   const hoveredIndex = this.hoveredRowIndex();
    //   rows.forEach(row => {
    //     const indexAttr = row.getAttribute('data-row-index');
    //     if (indexAttr !== null) {
    //       const index = parseInt(indexAttr, 10);
    //       if (index === hoveredIndex) {
    //         row.classList.add('is-hovered');
    //       } else {
    //         row.classList.remove('is-hovered');
    //       }
    //     }
    //   });
    // });
  }

  get table(): Table<T> {
    return this._table() as Table<T>;
  }

  get ngsSort(): SortDirective {
    return this._ngsSort() as SortDirective;
  }

  hasCellRenderer(cellRenderer: string): boolean {
    return this.cellRenderersMap.has(cellRenderer);
  }

  getCellRenderer(cellRenderer: string): any {
    return this.cellRenderersMap.get(cellRenderer);
  }

  private readonly headerSelection = computed(() => {
    this._selectionTick();
    if (!this.selection.hasValue()) return { checked: false, partial: false };
    const scope = this.selectionScope();
    if (this.rowModelType() === 'serverSide' && scope !== 'page' && this.getRowId()) {
      const checked = this.selection.allMatching && this.selection.excluded.size === 0;
      return { checked, partial: !checked };
    }

    const columnar = this._columnarRows();
    const query = this._columnarResult();
    let count: number;
    let selected: number;
    if (columnar && !(scope === 'page' && this.withPagination())) {
      count = scope === 'all' ? columnar.length : this.clientRowCount();
      const included = scope !== 'all' && query?.rows === columnar ? query.result.included : null;
      selected = included ? this.selection.selected.filter(row => {
        const index = this._columnarRowKeys.get(row as object);
        return index !== undefined && !!(included[index >>> 3] & (1 << (index & 7)));
      }).length : this.selection.size;
    } else {
      const rows = this.selectionRows(scope);
      count = rows.length;
      selected = rows.reduce((total, row) => total + Number(this.selection.isSelected(row)), 0);
    }
    return { checked: count > 0 && selected === count, partial: selected > 0 && selected < count };
  });

  isAllSelected(): boolean {
    return this.headerSelection().checked;
  }

  protected isPartiallySelected(): boolean {
    return this.headerSelection().partial;
  }

  toggleAllRows(): void {
    if (this.isAllSelected()) {
      this.unselectAll();
    } else {
      this.selectAll();
    }
  }

  rowSelectionToggle(event: CheckboxChange, row: T): void {
    if (event.checked) {
      if (this.rowSelection() === 'single') this.selection.clear();
      this.selection.select(row);
    } else {
      this.selection.deselect(row);
    }

    this.rowSelectionChanged.emit({
      source: 'checkbox',
      checkboxChange: event,
      row,
      checked: event.checked
    });

    this.emitSelection();
  }

  protected selectRowByClick(event: MouseEvent, row: T): void {
    if (!this.allowSingleRowSelectionByClick() || this._isInteractiveRowClick(event)) {
      return;
    }

    this.selectOne(row);
  }

  private _isInteractiveRowClick(event: MouseEvent): boolean {
    if (event.defaultPrevented) {
      return true;
    }

    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return false;
    }

    return !!target.closest([
      'a',
      'button',
      'input',
      'select',
      'textarea',
      '[contenteditable="true"]',
      '[role="button"]',
      '[role="checkbox"]',
      '[role="menuitem"]',
      'ngs-checkbox',
      'ngs-menu',
      'ngs-data-view-action-bar',
    ].join(','));
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.resetScroll();
  }

  private resetScroll(): void {
    const scroller = this._scrollbarArea()?.scrollableContentRef().nativeElement;
    if (scroller) scroller.scrollTop = 0;
    this._scrollAnchor = null;
    this._scrollTop.set(0);
    this.activeCell.update(cell => ({ ...cell, row: 0 })); this._selectionAnchor = 0;
  }

  private cancelPendingRequest(): void {
    const cleanup = this._pendingRequestCleanup; this._pendingRequestCleanup = null; cleanup?.();
  }

  private beginRowModel(mode: DataViewRowModelType): void {
    if (mode === this._lastRowModelType) return;
    this._lastRowModelType = mode; this._lastRequestKey = null; this._requestId++;
    this.cancelPendingRequest();
    this._hasDataOnServer.set(undefined);
    this.resetServerCount();
    this.error.set(null); this._isFiltering.set(false); this._isSorting.set(false);
    this.loaded.set(mode === 'clientSide'); this._internalLoading.set(mode === 'serverSide');
    this._dataSource.sort = null; this._dataSource.filter = ''; this._dataSource.data = [];
    this.resetScroll();
  }

  private resetServerCount(): void {
    this._serverPageEnd = null;
    this._serverCountKnown.set(false);
    this._serverSideRowCount.set(0);
  }

  private updateServerPagination(page: number, pageSize: number, rows: number, total?: number): void {
    if (total !== undefined) {
      this._serverCountKnown.set(true);
      this._serverSideRowCount.set(Math.max(0, total));
    } else if (!this._serverCountKnown()) {
      const endRow = page * pageSize + rows;
      if (!rows) {
        const confirmedEnd = this._serverPageEnd ?? Math.max(0, this._serverSideRowCount() - 1);
        this._serverPageEnd = Math.min(endRow, confirmedEnd);
      } else if (rows < pageSize) {
        this._serverPageEnd = endRow;
      } else if (this._serverPageEnd !== null && endRow > this._serverPageEnd) {
        this._serverPageEnd = null;
      }
      // A full page can be followed by another. A short page bounds the list.
      this._serverSideRowCount.set(this._serverPageEnd ?? Math.max(this._serverSideRowCount(), endRow + 1));
    }

    const lastPage = Math.max(0, Math.ceil(this._serverSideRowCount() / Math.max(1, pageSize)) - 1);
    if (page > lastPage) {
      this.pageIndex.set(lastPage);
      this.resetScroll();
    }
  }

  protected sortColumn(col: DataViewColumnDef, direction: SortDirection): void {
    this.onSortChange({ active: col.field, direction });
  }

  getSnapshot(): DataViewState[] {
    return this.normalizedColumns().map(col => ({
      field: col.field,
      visible: col.visible ?? true,
      width: col.width,
      pinned: !!col.pinned,
      pinAlign: col.pinned ? col.pinAlign : undefined
    }));
  }

  applyState(state: DataViewState[]): void {
    if (!state || state.length === 0) return;

    const pinOverrides: Record<string, { pinned: boolean; pinAlign: DataViewPinAlign }> = {};
    const widthOverrides: Record<string, DataViewColumnDef['width']> = {};
    const visibility: Record<string, boolean> = {};
    const stateByField = new Map(state.map(column => [column.field, column]));
    this.columnDefs().forEach(col => {
      const colState = stateByField.get(col.field);
      if (colState) {
        visibility[col.field] = colState.visible !== false;
        if (colState.width !== undefined) {
          widthOverrides[col.field] = colState.width;
        }
        pinOverrides[col.field] = {
          pinned: !!colState.pinned,
          pinAlign: colState.pinAlign
        };
      }
    });

    this._manualPinned.set(pinOverrides);
    this._manualWidths.set(widthOverrides);
    this._manualVisibility.set(visibility);
    this._manualOrder.set(state.map(c => c.field));
    this._cdr.markForCheck();
  }

  protected pinColumn(col: any, align: DataViewPinAlign | null): void {
    const pinOverrides = { ...this._manualPinned() };

    if (align === null) {
      pinOverrides[col.field] = { pinned: false, pinAlign: undefined };
    } else {
      pinOverrides[col.field] = { pinned: true, pinAlign: align };
    }
    this._manualPinned.set(pinOverrides);
    this._cdr.markForCheck();
  }

  protected autosizeColumn(col: DataViewColumnDef): void {
    const width = this._calculateColumnAutosize(col);
    if (width > 0) {
      const widths = { ...this._manualWidths() };
      widths[col.field] = `${width}px`;
      this._manualWidths.set(widths);
      this._cdr.markForCheck();
    }
  }

  protected autosizeAllColumns(): void {
    const widths = { ...this._manualWidths() };
    let changed = false;
    this.normalizedColumns().forEach(col => {
      if (col.visible) {
        const width = this._calculateColumnAutosize(col);
        if (width > 0) {
          widths[col.field] = `${width}px`;
          changed = true;
        }
      }
    });

    if (changed) {
      this._manualWidths.set(widths);
      this._cdr.markForCheck();
    }
  }

  private _calculateColumnAutosize(col: DataViewColumnDef): number {
    if (!isPlatformBrowser(this._platformId)) return 0;

    const gridRoot = this._elRef.nativeElement;
    const headerCells = Array.from(gridRoot.querySelectorAll(`.header-cell`)) as HTMLElement[];
    const targetHeaderCell = headerCells.find(cell => {
      const sortHeader = cell.querySelector('[ngs-sort-header]');
      return sortHeader?.getAttribute('ngs-sort-header') === col.field;
    });

    if (!targetHeaderCell) return 0;

    const headerContent = targetHeaderCell.querySelector('.grow') as HTMLElement;
    const headerWidth = (headerContent?.scrollWidth ?? 0)
      + 32 // padding-left/right
      + 32; // extra space for sort icon and menu button

    let maxContentWidth = headerWidth;
    const cells = Array.from(gridRoot.querySelectorAll<HTMLElement>('.cell')).filter(cell => cell.dataset['columnField'] === col.field).slice(0, 50);
    for (const cell of cells) {
      const content = cell.firstElementChild as HTMLElement | null;
      if (content) maxContentWidth = Math.max(maxContentWidth, content.scrollWidth + 32);
    }

    return Math.min(Math.max(maxContentWidth, 60), 500);
  }

  protected resetColumns(): void {
    const initialState = this._initialViewState();
    if (initialState.length > 0) {
      this.applyState(initialState);
    }

    this._manualWidths.set({});
    this._manualPinned.set({});
    this._manualOrder.set(null);
    this._manualVisibility.set({});
    this._cdr.markForCheck();
  }

  protected openColumnSettingsDialog(): void {
    const dialogRef = this._dialog.open<DataViewColumnSettingsDialog, any, ColumnSettingsDialogResult>(DataViewColumnSettingsDialog, {
      width: '420px',
      maxWidth: 'calc(100vw - 32px)',
      showCloseButton: true,
      data: {
        columns: this.normalizedColumns(),
      },
    });

    dialogRef.afterClosed().subscribe((result: ColumnSettingsDialogResult | undefined) => {
      if (result) {
        const newOrder = result.columns.map((c: any) => c.field);
        const newVisibility = { ...this._manualVisibility() };
        const newPinned = { ...this._manualPinned() };

        result.columns.forEach((c: any) => {
          newVisibility[c.field] = c.visible !== false;
          newPinned[c.field] = { pinned: !!c.pinned, pinAlign: c.pinAlign };
        });

        // Add back missing columns that were filtered out in dialog
        const currentOrder = this._manualOrder() || this.columnDefs().map(c => c.field);
        const resultFields = new Set(newOrder);
        const fullOrder = [...newOrder];

        currentOrder.forEach(field => {
          if (!resultFields.has(field)) {
            // Find where it should be inserted to keep relative order if possible,
            // but just appending is also a common strategy for "static" columns.
            // Let's try to maintain the original relative order.
            fullOrder.push(field);
          }
        });

        this._manualOrder.set(fullOrder);
        this._manualVisibility.set(newVisibility);
        this._manualPinned.set(newPinned);
        this._cdr.markForCheck();
      }
    });
  }

  protected onSortChange(event: Sort): void {
    this.sortState.set(event);
    this.pageIndex.set(0); this.resetScroll();
    if (this.rowModelType() !== 'serverSide' && !this._columnarRows()) {
      this.dataSource().sort = this.ngsSort || null;
    }
    this.sortChange.emit(event);
  }

  private selectionRows(scope: DataViewSelectionScope): T[] {
    this._dsRenderTick();
    if (this.rowModelType() === 'serverSide') return this._dataSource.data;
    const columnar = this._columnarRows();
    if (columnar) {
      if (scope === 'all') return Array.from({ length: columnar.length }, (_, index) => columnar.at(index));
      const page = scope === 'page';
      const count = page ? this.effectiveDataLength() : this.clientRowCount();
      const offset = page ? this.pageOffset() : 0;
      return Array.from({ length: count }, (_, index) => this.rowAt(index, offset)!);
    }
    const rows = scope === 'all' ? this.data() : this.dataSource().sortedData;
    return scope === 'page' && this.withPagination()
      ? rows.slice(this.pageIndex() * this.pageSize(), (this.pageIndex() + 1) * this.pageSize()) : rows;
  }

  selectAll(scope: DataViewSelectionScope = this.selectionScope()): void {
    const data = this.selectionRows(scope);
    this._selectedScope = this.rowModelType() === 'serverSide' && !this.getRowId() ? 'page' : scope;
    this._selectedSearch = scope === 'all' ? '' : this.search().trim();
    this._selectedFilters = scope === 'all' ? {} : normalizeDataViewFilters(this.normalizedFilters());
    if (this.rowSelection() === 'single') {
      this.selection.clear(); if (data[0]) this.selection.select(data[0]);
    } else if (this.rowModelType() === 'serverSide' && scope !== 'page' && this.getRowId()) {
      this.selection.selectMatching(data);
    } else {
      this.selection.selectRows(data);
    }
    this.emitSelection();
    this.allRowsSelectionChanged.emit(true);
  }

  unselectAll(): void {
    this.selection.clear();
    this.emitSelection();
    this.allRowsSelectionChanged.emit(false);
  }

  selectOne(row: T): void {
    if (this.selection.size === 1 && this.selection.isSelected(row)) {
      return;
    }

    this.selection.clear();
    this.selection.select(row);

    this.rowSelectionChanged.emit({
      source: 'row',
      row,
      checked: true
    });
    this.emitSelection();
  }

  isSelected(row: T): boolean {
    this._selectionTick();
    return this.selection.isSelected(row);
  }

  hasSelected(): boolean {
    this._selectionTick();
    return this.selection.hasValue();
  }

  getSelection(): DataViewSelectionState<T> {
    const isId = (value: unknown): value is DataViewRowId => typeof value === 'string' || typeof value === 'number';
    return { scope: this._selectedScope, allMatching: this.selection.allMatching,
      rowIds: this.selection.keys.filter(isId), excludedRowIds: [...this.selection.excluded].filter(isId),
      rows: this.selection.selected, search: this._selectedSearch, columnFilters: normalizeDataViewFilters(this._selectedFilters) };
  }

  private emitSelection(): void {
    this._selectionTick.update(value => value + 1);
    this.selectionChanged.emit(this.selection.selected);
    this.selectionStateChanged.emit(this.getSelection()); this._cdr.markForCheck();
  }

  getState(): DataViewViewState {
    return { version: 1, columns: this.getSnapshot(), sort: { ...this.sortState() },
      search: this.search(), columnFilters: normalizeDataViewFilters(this.normalizedFilters()), pageSize: this.pageSize() };
  }

  setState(value: DataViewViewState): void {
    const state = normalizeDataViewState(value, this.normalizedColumns());
    this.applyState(state.columns); this.sortState.set(state.sort); this.search.set(state.search);
    this.columnFilters.set(state.columnFilters); this.pageSize.set(state.pageSize); this.pageIndex.set(0); this.resetScroll();
  }

  private validateViewName(name: string, id?: string): string {
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > 100) throw new Error('View name must contain 1–100 characters');
    if (this.savedViews().some(view => view.id !== id && view.name.toLocaleLowerCase() === trimmed.toLocaleLowerCase())) throw new Error('A view with this name already exists');
    return trimmed;
  }

  saveView(name: string, id?: string): DataViewSavedView {
    if (id && !this.savedViews().some(view => view.id === id)) throw new Error(`Unknown saved view: ${id}`);
    const view = { id: id ?? crypto.randomUUID(), name: this.validateViewName(name, id), state: this.getState() };
    this.savedViews.update(views => id ? views.map(item => item.id === id ? view : item) : [...views, view]);
    this._activeViewId.set(view.id); return view;
  }

  applyView(id: string | null): void {
    if (!id) {
      if (this._initialFullState) this.setState(this._initialFullState);
      this._activeViewId.set(null); this.viewApplied.emit(null); return;
    }
    const view = this.savedViews().find(item => item.id === id);
    if (!view) throw new Error(`Unknown saved view: ${id}`);
    this.setState(view.state); this._activeViewId.set(id); this.viewApplied.emit(view);
  }

  renameView(id: string, name: string): void {
    if (!this.savedViews().some(view => view.id === id)) throw new Error(`Unknown saved view: ${id}`);
    const trimmed = this.validateViewName(name, id);
    this.savedViews.update(views => views.map(view => view.id === id ? { ...view, name: trimmed } : view));
  }

  deleteView(id: string): void {
    this.savedViews.update(views => views.filter(view => view.id !== id));
    if (this.activeViewId() === id) this.applyView(null);
  }

  protected updateCurrentView(): void {
    const view = this.savedViews().find(v => v.id === this.activeViewId()); if (view) this.saveView(view.name, view.id);
  }

  protected openSavedViewDialog(rename = false): void {
    const current = rename ? this.savedViews().find(v => v.id === this.activeViewId()) : undefined;
    this._dialog.open<DataViewSavedViewDialog, unknown, string>(DataViewSavedViewDialog, {
      width: '420px', maxWidth: 'calc(100vw - 32px)', showCloseButton: true,
      data: { name: current?.name, existingNames: this.savedViews().filter(v => v.id !== current?.id).map(v => v.name) }
    }).afterClosed().subscribe(name => { if (name) { if (current) this.renameView(current.id, name); else this.saveView(name); } });
  }

  private viewStorage() {
    return this._config?.viewStorage ?? this._doc.defaultView?.localStorage;
  }

  protected headerId(field: string): string { return `${this.gridId}-header-${this.columnIndex(field)}`; }
  protected cellId(row: number, field: string): string { return `${this.gridId}-row-${row}-cell-${this.columnIndex(field)}`; }
  protected columnIndex(field: string): number { return this.columnIndexes().get(field) ?? 0; }
  protected rowOwnedCells(row: number): string { return this.renderedColumns().map(field => this.cellId(row, field)).join(' '); }
  protected headerOwnedCells(): string { return this.renderedColumns().map(field => this.headerId(field)).join(' '); }
  protected globalRowIndex(row: number): number { return row + (this.withPagination() || this.rowModelType() === 'serverSide' ? this.pageIndex() * this.pageSize() : 0); }
  protected isActiveCell(row: number, field: string): boolean {
    return this.activeCell().row === row && this.activeCell().column === this.columnIndex(field) - 1;
  }

  protected activateCell(event: MouseEvent, row: number, field: string): void {
    this.activeCell.set({ row, column: this.columnIndex(field) - 1 });
    if (!this._isInteractiveRowClick(event)) this._elRef.nativeElement.querySelector<HTMLElement>('[role="grid"]')?.focus({ preventScroll: true });
  }

  protected onGridKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement;
    if (target.closest('button, input, select, textarea, [contenteditable="true"], [role="combobox"], [role="separator"], [role="button"]')) return;
    const active = this.activeCell(); let { row, column } = active;
    const length = this.effectiveDataLength(); if (!length) return;
    const maxCol = this.logicalColumns().length - 1;
    const page = Math.max(1, Math.floor(this.viewportHeight() / this.rowHeight()));
    const rtl = this._doc.defaultView?.getComputedStyle(this._elRef.nativeElement).direction === 'rtl';
    switch (event.key) {
      case 'ArrowDown': row++; break;
      case 'ArrowUp': row--; break;
      case 'ArrowRight': column += rtl ? -1 : 1; break;
      case 'ArrowLeft': column += rtl ? 1 : -1; break;
      case 'Home': column = 0; if (event.ctrlKey || event.metaKey) row = 0; break;
      case 'End': column = maxCol; if (event.ctrlKey || event.metaKey) row = length - 1; break;
      case 'PageDown': row += page; break;
      case 'PageUp': row -= page; break;
      case ' ': if (this.withSelection()) { this.selectKeyboardRange(row, event.shiftKey); event.preventDefault(); } return;
      case 'a': if ((event.ctrlKey || event.metaKey) && this.withSelection()) { this.selectAll(); event.preventDefault(); } return;
      case 'Escape': if (this.withSelection()) this.unselectAll(); return;
      case 'Enter': { const record = this.rowAt(row); if (record) this.rowActivated.emit(record); return; }
      default: return;
    }
    event.preventDefault(); row = Math.max(0, Math.min(row, length - 1)); column = Math.max(0, Math.min(column, maxCol));
    this.activeCell.set({ row, column }); this.revealActiveCell();
    if (event.shiftKey && this.withSelection() && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) this.selectKeyboardRange(row, true);
  }

  private selectKeyboardRange(index: number, extend: boolean): void {
    const record = this.rowAt(index); if (!record) return;
    if (this.rowSelection() === 'single') { this.selection.clear(); this.selection.select(record); }
    else if (extend) {
      const start = Math.min(this._selectionAnchor, index);
      const end = Math.max(this._selectionAnchor, index);
      this.selection.selectRows(Array.from({ length: end - start + 1 }, (_, offset) => this.rowAt(start + offset)!));
    }
    else {
      this._selectionAnchor = index;
      if (this.selection.isSelected(record)) this.selection.deselect(record); else this.selection.select(record);
    }
    this.rowSelectionChanged.emit({ source: 'keyboard', row: record, checked: this.selection.isSelected(record) }); this.emitSelection();
  }

  private revealActiveCell(): void {
    const scroller = this._scrollbarArea()?.scrollableContentRef().nativeElement; if (!scroller) return;
    const { row, column } = this.activeCell();
    const top = row * this.rowHeight();
    const height = this.viewportHeight();
    const current = this._scrollTop();
    if (top < current) this.setLogicalScrollTop(scroller, top);
    else if (top + this.rowHeight() > current + height) {
      this.setLogicalScrollTop(scroller, top + this.rowHeight() - height);
    }

    this.revealColumn(this.logicalColumns()[column]);
  }

  protected revealColumn(field: string): void {
    const scroller = this._scrollbarArea()?.scrollableContentRef().nativeElement;
    if (!scroller) return;
    const { offsets, fieldIndexes } = this.centerLayout();
    const index = fieldIndexes.get(field);
    if (index === undefined) return;
    const rtl = this._doc.defaultView?.getComputedStyle(scroller).direction === 'rtl';
    const left = Math.abs(scroller.scrollLeft);
    const width = scroller.clientWidth;
    const start = offsets[index];
    const end = offsets[index + 1];
    if (start < left || end - start > width) scroller.scrollLeft = rtl ? -start : start;
    else if (end > left + width) scroller.scrollLeft = (rtl ? -1 : 1) * (end - width);
    this._scrollLeft.set(scroller.scrollLeft);
  }

  protected columnPixelWidth(col: DataViewColumnDef): number {
    if (!col.pinned) return Math.round(this.centerColumnWidth(col.field));
    const header = this._doc.getElementById(this.headerId(col.field));
    return Math.round(header?.getBoundingClientRect().width || parseFloat(String(col.width ?? this.minColumnWidth())));
  }
  protected columnMinWidth(col: DataViewColumnDef): number { return parseFloat(String(col.minWidth ?? this.minColumnWidth())); }
  protected columnMaxWidth(col: DataViewColumnDef): number { return parseFloat(String(col.maxWidth ?? 2000)); }
  protected resizeColumnWithKeyboard(event: KeyboardEvent, col: DataViewColumnDef): void {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault(); event.stopPropagation();
    const min = parseFloat(String(col.minWidth ?? this.minColumnWidth()));
    const max = parseFloat(String(col.maxWidth ?? 2000));
    const width = event.key === 'Home' ? min : event.key === 'End' ? max : this.columnPixelWidth(col) + (event.key === 'ArrowRight' ? 1 : -1) * (event.shiftKey ? 1 : 10);
    this._manualWidths.update(widths => ({ ...widths, [col.field]: `${Math.max(min, Math.min(max, width))}px` }));
  }

  setColumnFilter(field: string, filter: DataViewColumnFilter | null): void {
    const column = this.normalizedColumns().find(c => c.field === field);
    if (!column) throw new Error(`Unknown column: ${field}`);
    if (filter && column.filter && filter.type !== column.filter.type) throw new Error(`Filter type must be ${column.filter.type}`);
    const updated = { ...this.normalizedFilters() };
    const normalized = filter ? normalizeDataViewFilter(filter) : null;
    if (normalized) Object.defineProperty(updated, field, { value: normalized, enumerable: true, writable: true, configurable: true });
    else delete updated[field];
    this.columnFilters.set(updated);
  }

  clearFilters(): void { this.search.set(''); this.columnFilters.set({}); }

  protected openColumnFilter(column: DataViewColumnDef): void {
    this._dialog.open<DataViewColumnFilterDialog, unknown, { filter: DataViewColumnFilter | null }>(DataViewColumnFilterDialog, {
      width: '420px', maxWidth: 'calc(100vw - 32px)', showCloseButton: true,
      data: { column, filter: this.normalizedFilters()[column.field] }
    }).afterClosed().subscribe(result => { if (result) this.setColumnFilter(column.field, result.filter); });
  }
}
