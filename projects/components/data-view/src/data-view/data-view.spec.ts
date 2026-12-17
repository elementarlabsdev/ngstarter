import { page, userEvent } from 'vitest/browser';
import { TestBed } from '@angular/core/testing';
import { DataView } from './data-view';

async function create(options: Record<string, unknown> = {}, configure = true) {
  if (configure) TestBed.configureTestingModule({ imports: [DataView] });
  const fixture = TestBed.createComponent(DataView<{ id: number; name: string }>);
  fixture.componentRef.setInput('columnDefs', [{ field: 'name', name: 'Name', sortable: true }]);
  fixture.componentRef.setInput('data', Array.from({ length: 30 }, (_, id) => ({ id, name: `Row ${id}` })));
  for (const [key, value] of Object.entries(options)) fixture.componentRef.setInput(key, value);
  fixture.autoDetectChanges(); await fixture.whenStable(); return fixture;
}

describe('DataView column headings', () => {
  it('keeps cells aligned when browser focus scrolls a sortable header', async () => {
    const fixture = await create({
      data: [{ name: 'Hydrogen', weight: 1 }],
      columnDefs: [
        { field: 'name', name: 'Name', width: '180px', sortable: true },
        { field: 'weight', name: 'Weight', width: '180px', sortable: true },
      ],
    });
    const root: HTMLElement = fixture.nativeElement;
    root.style.width = '240px';
    const viewport = root.querySelector<HTMLElement>('.grid-header-center')!;
    const header = viewport.querySelector<HTMLElement>('[data-column-field="weight"]')!;
    const cell = root.querySelector<HTMLElement>('.cell[data-column-field="weight"]')!;
    await expect.poll(() => viewport.clientWidth).toBeLessThan(300);
    header.querySelector<HTMLElement>('[role="button"]')!.focus();
    await expect.poll(() => {
      fixture.detectChanges();
      const rect = cell.getBoundingClientRect();
      return Math.max(Math.abs(header.getBoundingClientRect().left - rect.left),
        rect.right - viewport.getBoundingClientRect().right);
    }).toBeLessThanOrEqual(1);
    expect(viewport.scrollLeft).toBe(0);
  });

  it('keeps automatic columns readable while preserving narrow explicit widths', async () => {
    const fixture = await create({ columnDefs: [
      { field: 'id', name: 'ID', width: '64px' },
      { field: 'name', name: 'Name' },
      { field: 'status', name: 'Status' },
      { field: 'amount', name: 'Amount' },
    ] });
    const root: HTMLElement = fixture.nativeElement;
    root.style.width = '220px';
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    await fixture.whenStable();
    const width = (field: string) => root.querySelector<HTMLElement>(
      `[role="columnheader"][data-column-field="${field}"]`,
    )!.getBoundingClientRect().width;
    expect(width('id')).toBe(64);
    expect(width('name')).toBeGreaterThanOrEqual(112);
    root.style.width = '96px';
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    await fixture.whenStable();
    expect(width('name')).toBeLessThanOrEqual(96);
    expect(width('name')).toBeGreaterThanOrEqual(90);
    fixture.componentRef.setInput('minColumnWidth', 160);
    await fixture.whenStable();
    expect(width('name')).toBeGreaterThanOrEqual(160);
    expect(width('id')).toBe(64);
  });

  it('aligns the header independently in pinned and unpinned columns', async () => {
    const fixture = await create({ columnDefs: [
      { field: 'id', name: 'ID', pinned: true, pinAlign: 'start', headerAlign: 'center' },
      { field: 'name', name: 'Name', headerAlign: 'end' },
    ] });
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('[role="columnheader"][data-column-field="id"] .justify-center')).toBeTruthy();
    expect(root.querySelector('[role="columnheader"][data-column-field="name"] .justify-end')).toBeTruthy();
  });
});

describe('DataView row sizing', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('only highlights matching row fragments when hoverRows is enabled', async () => {
    const fixture = await create({
      autoHeight: true,
      withSelection: true,
      columnDefs: [
        { field: 'id', name: 'ID', pinned: true, pinAlign: 'start' },
        { field: 'name', name: 'Name' },
      ],
    });
    const host: HTMLElement = fixture.nativeElement;
    const row = host.querySelector<HTMLElement>('.grid-body-center .grid-row')!;
    row.dispatchEvent(new MouseEvent('mouseenter'));
    await fixture.whenStable();
    expect(host.querySelector('.is-hovered')).toBeNull();

    fixture.componentRef.setInput('hoverRows', true);
    await fixture.whenStable();
    expect(row.classList.contains('is-hovered')).toBe(true);
    expect(host.querySelector('.grid-body-left .grid-row.is-hovered')).not.toBeNull();
    fixture.componentRef.setInput('hoverRows', false);
    await fixture.whenStable();
    expect(host.querySelector('.is-hovered')).toBeNull();
  });

  it('uses the rendered page length for intrinsic sizing and updates it on row changes', async () => {
    const fixture = await create({ autoHeight: true, withPagination: true, pageSize: 5, rowHeight: 48 });
    const host: HTMLElement = fixture.nativeElement;
    const rowsHeight = () => host.style.getPropertyValue('--ngs-data-view-rows-height');
    expect(rowsHeight()).toBe('240px');
    fixture.componentRef.setInput('data', [{ id: 0, name: 'Forma' }]);
    await fixture.whenStable();
    expect(rowsHeight()).toBe('48px');
    fixture.componentRef.setInput('rowHeight', 54);
    await fixture.whenStable();
    expect(rowsHeight()).toBe('54px');
  });

  it('uses the theme header height until an explicit height is supplied', async () => {
    const fixture = await create();
    const host: HTMLElement = fixture.nativeElement;
    host.style.setProperty('--ngs-data-view-header-height', '36.25px');
    const header = host.querySelector<HTMLElement>('.grid-header')!;
    expect(header.getBoundingClientRect().height).toBe(36.25);
    fixture.componentRef.setInput('headerHeight', 55);
    await fixture.whenStable();
    expect(header.getBoundingClientRect().height).toBe(55);
  });

  it('uses compact rows by default and keeps custom heights local to the grid', async () => {
    const fixture = await create({ withSelection: true });
    const heights = () => Array.from(fixture.nativeElement.querySelectorAll('.grid-row'),
      (row: HTMLElement) => row.getBoundingClientRect().height);

    expect(new Set(heights())).toEqual(new Set([50]));
    fixture.componentRef.setInput('rowHeight', 86);
    await fixture.whenStable();
    expect(new Set(heights())).toEqual(new Set([86]));
    fixture.componentRef.setInput('rowHeight', undefined);
    await fixture.whenStable();
    expect(new Set(heights())).toEqual(new Set([50]));
  });
});

describe('DataView query correctness', () => {
  afterEach(() => TestBed.resetTestingModule());
  it('shows a waiting message only before the server source starts loading', async () => {
    const fixture = await create({ rowModelType: 'serverSide', withPagination: true });
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('.waiting-for-data')?.textContent).toContain('Waiting for data');
    expect(host.querySelector('[role="grid"], ngs-paginator')).toBeNull();
    fixture.componentRef.setInput('loading', true);
    await fixture.whenStable();
    expect(host.querySelector('.waiting-for-data')).toBeNull();
    expect(host.querySelector('[role="grid"]')?.getAttribute('aria-busy')).toBe('true');
    expect(host.querySelector('.grid-header')).not.toBeNull();
    expect(host.querySelectorAll('.grid-body .loading-rows ngs-skeleton')).toHaveLength(3);
    fixture.componentRef.setInput('loading', false);
    await fixture.whenStable();
    expect(host.querySelector('.loading-rows')).toBeNull();
  });

  it('resets a later page on search and clamps it after records shrink', async () => {
    const f = await create({ withPagination: true, pageIndex: 2 });
    expect(f.componentInstance.pageIndex()).toBe(2);
    f.componentInstance.api.search('Row 29'); await f.whenStable();
    expect(f.componentInstance.pageIndex()).toBe(0);
    f.componentInstance.api.search(''); await f.whenStable();
    f.componentInstance.pageIndex.set(2); await f.whenStable();
    f.componentRef.setInput('data', [{ id: 1, name: 'Only row' }]); await f.whenStable();
    expect(f.componentInstance.pageIndex()).toBe(0);
  });
  it('routes API search to the server datasource with the same query as input search', async () => {
    const requests: any[] = [];
    const f = await create({ rowModelType: 'serverSide', datasource: { getItems: (p: any) => { requests.push(p); p.successCallback([], 0); } } });
    f.componentInstance.api.search('Needle'); await f.whenStable();
    await expect.poll(() => requests.at(-1)?.filterModel).toBe('Needle');
    expect(f.componentInstance.search()).toBe('Needle');
  });
});

describe('DataView selection scopes', () => {
  afterEach(() => TestBed.resetTestingModule());
  it('summarizes the page selection and clears it without deleting records', async () => {
    const fixture = await create({ withSelection: true, withPagination: true, pageSize: 3, selectionScope: 'page' });
    const host: HTMLElement = fixture.nativeElement;
    const grid = fixture.componentInstance;
    expect(host.querySelector('.selection-summary')).toBeNull();
    grid.selectAll();
    await fixture.whenStable();
    expect(host.querySelector('.selection-summary [role="status"]')?.textContent?.trim()).toBe('3 selected');
    host.querySelector<HTMLButtonElement>('button[aria-label="Clear selection"]')!.click();
    await fixture.whenStable();
    expect(grid.hasSelected()).toBe(false);
    expect(host.querySelector('.selection-summary')).toBeNull();
    expect(grid.data()).toHaveLength(30);
  });
  it('selects filtered results without hidden rows and preserves IDs on reload', async () => {
    const f = await create({ getRowId: (r: any) => r.id, withSelection: true });
    f.componentInstance.api.search('Row 29'); await f.whenStable(); f.componentInstance.selectAll();
    expect(f.componentInstance.getSelection().rowIds).toEqual([29]);
    const next = Array.from({ length: 30 }, (_, id) => ({ id, name: `Updated ${id}` }));
    f.componentRef.setInput('data', next); await f.whenStable();
    expect(f.componentInstance.isSelected(next[29])).toBe(true);
    expect(f.componentInstance.getSelection().rows).toEqual([next[29]]);
  });
  it('limits page selection and correctly evaluates the current header checkbox', async () => {
    const f = await create({ getRowId: (r: any) => r.id, withPagination: true, selectionScope: 'page', pageIndex: 1 });
    f.componentInstance.selectAll(); expect(f.componentInstance.getSelection().rowIds).toEqual([10,11,12,13,14,15,16,17,18,19]);
    expect(f.componentInstance.isAllSelected()).toBe(true);
    f.componentInstance.pageIndex.set(2); await f.whenStable(); expect(f.componentInstance.isAllSelected()).toBe(false);
  });
  it('represents server-wide selection and clears filtered all-matching selection when query changes', async () => {
    const f = await create({ rowModelType: 'serverSide', getRowId: (r: any) => r.id, datasource: { getItems: (p: any) => p.successCallback([{ id: 1, name: 'Server' }], 1000) } });
    f.componentInstance.selectAll('filtered'); expect(f.componentInstance.getSelection().allMatching).toBe(true);
    expect(f.componentInstance.isSelected({ id: 999, name: 'Unloaded' })).toBe(true);
    f.componentInstance.rowSelectionToggle({ checked: false } as any, { id: 1, name: 'Server' });
    expect(f.componentInstance.getSelection().excludedRowIds).toEqual([1]);
    f.componentInstance.api.search('Different'); await f.whenStable(); expect(f.componentInstance.hasSelected()).toBe(false);
  });
});

describe('DataView server lifecycle', () => {
  afterEach(() => TestBed.resetTestingModule());
  it('aborts replaced requests, ignores stale replies, and renders errors with Retry', async () => {
    const requests: any[] = []; const cleanup = vi.fn();
    const f = await create({ rowModelType: 'serverSide', datasource: { getItems: (p: any) => { requests.push(p); return cleanup; } } });
    const old = requests.at(-1); f.componentInstance.pageIndex.set(1); await f.whenStable();
    expect(old.signal.aborted).toBe(true); expect(cleanup).toHaveBeenCalled();
    old.successCallback([{ id: 1, name: 'Stale' }], 100); expect(f.nativeElement.textContent).not.toContain('Stale');
    requests.at(-1).failCallback(new Error('Offline')); await f.whenStable();
    expect(f.componentInstance.loadStatus()).toBe('error'); expect(f.nativeElement.textContent).toContain('Offline');
    [...f.nativeElement.querySelectorAll('button')].find((b: any) => b.textContent.trim() === 'Retry').click(); await f.whenStable();
    expect(f.componentInstance.error()).toBeNull();
    requests.at(-1).successCallback([{ id: 2, name: 'Restored' }], 100); await f.whenStable();
    expect(f.nativeElement.textContent).toContain('Restored');
  });
  it('keeps records visible during refresh and cleans up on destroy', async () => {
    const requests: any[] = [];
    const f = await create({ rowModelType: 'serverSide', datasource: { getItems: (p: any) => requests.push(p) } });
    requests.at(-1).successCallback([{ id: 2, name: 'Visible row' }], 1); await f.whenStable();
    f.componentInstance.refresh(); await f.whenStable();
    expect(f.componentInstance.refreshing()).toBe(true); expect(f.nativeElement.textContent).toContain('Visible row');
    const pending = requests.at(-1); f.destroy(); expect(pending.signal.aborted).toBe(true);
  });
  it('keeps the last confirmed count while refreshing and after an error until retry succeeds', async () => {
    const requests: any[] = [];
    const f = await create({
      rowModelType: 'serverSide', withPagination: true,
      datasource: { getItems: (p: any) => requests.push(p) },
    });
    const count = () => f.nativeElement.querySelector('ngs-paginator').textContent;
    const rows = [{ id: 1, name: 'Visible row' }];
    requests.at(-1).successCallback(rows, 123);
    await f.whenStable();
    f.componentInstance.refresh();
    await f.whenStable();
    expect(count()).toContain('123');
    requests.at(-1).failCallback('Offline');
    await f.whenStable();
    expect(count()).toContain('123');
    f.nativeElement.querySelector('ngs-alert button').click();
    await f.whenStable();
    requests.at(-1).successCallback(rows, 456);
    await f.whenStable();
    expect(count()).toContain('456');
  });
  it('captures synchronous datasource failures', async () => {
    const f = await create({ rowModelType: 'serverSide', datasource: { getItems: () => { throw new Error('Sync failure'); } } });
    expect(f.componentInstance.error()).toBe('Sync failure');
  });
  it('reports one refresh completion and reports later pagination as a normal load', async () => {
    const fixture = await create({
      rowModelType: 'serverSide',
      datasource: { getItems: (params: any) => params.successCallback([{ name: 'Row' }], 100) },
    });
    const view = fixture.componentInstance;
    const loaded = vi.fn();
    const refreshed = vi.fn();
    view.loadEnd.subscribe(loaded);
    view.refreshEnd.subscribe(refreshed);

    view.refresh();
    await fixture.whenStable();
    expect(refreshed).toHaveBeenCalledOnce();
    view.pageIndex.set(1);
    await fixture.whenStable();
    expect(loaded).toHaveBeenCalledOnce();
    expect(refreshed).toHaveBeenCalledOnce();
  });
  it('clears a known row count when the datasource is replaced', async () => {
    const fixture = await create({
      rowModelType: 'serverSide',
      datasource: { getItems: (params: any) => params.successCallback([{ name: 'First' }], 100) },
    });
    const grid = () => fixture.nativeElement.querySelector('[role="grid"]');
    expect(grid().getAttribute('aria-rowcount')).toBe('101');

    fixture.componentRef.setInput('datasource', {
      getItems: (params: any) => params.successCallback([{ name: 'Second' }]),
    });
    await fixture.whenStable();
    expect(grid().getAttribute('aria-rowcount')).toBe('-1');
  });

  it('drops selection and exclusions when switching server datasets with the same row IDs', async () => {
    const fixture = await create({
      rowModelType: 'serverSide',
      getRowId: (row: { id: number }) => row.id,
      datasource: { getItems: (params: any) => params.successCallback([{ id: 1, name: 'First' }], 2) },
    });
    const view = fixture.componentInstance;
    view.selectAll('all');
    expect(view.getSelection().allMatching).toBe(true);
    view.rowSelectionToggle({ checked: false } as any, { id: 1, name: 'First' });
    expect(view.getSelection().excludedRowIds).toEqual([1]);

    fixture.componentRef.setInput('datasource', {
      getItems: (params: any) => params.successCallback([{ id: 1, name: 'Second' }], 1),
    });
    await fixture.whenStable();

    expect(view.getSelection()).toMatchObject({ allMatching: false, rowIds: [], excludedRowIds: [] });
    expect(view.isSelected({ id: 1, name: 'Second' })).toBe(false);

    view.selectAll('all');
    fixture.componentRef.setInput('rowModelType', 'clientSide');
    await fixture.whenStable();
    expect(view.getSelection()).toMatchObject({ allMatching: false, rowIds: [], excludedRowIds: [] });
  });

  it('pages through an unknown total and returns to the last full page after an empty response', async () => {
    const rows = Array.from({ length: 4 }, (_, id) => ({ id, name: `Row ${id}` }));
    const fixture = await create({
      withPagination: true,
      showFirstLastButtons: true,
      pageSize: 2,
      rowModelType: 'serverSide',
      datasource: {
        getItems: (params: any) => params.successCallback(rows.slice(params.startRow, params.endRow)),
      },
    });
    const root: HTMLElement = fixture.nativeElement;
    const next = () => root.querySelector<HTMLButtonElement>('.ngs-paginator-navigation-next')!;
    const label = () => root.querySelector('.ngs-paginator-range-label')?.textContent?.trim();
    expect(label()).toBe('1 – 2');
    expect(root.querySelector('.ngs-paginator-navigation-last')).toBeNull();
    expect(next().disabled).toBe(false);

    next().click();
    await fixture.whenStable();
    expect(label()).toBe('3 – 4');
    expect(next().disabled).toBe(false);

    next().click();
    await fixture.whenStable();
    expect(fixture.componentInstance.pageIndex()).toBe(1);
    expect(label()).toBe('3 – 4');
    expect(next().disabled).toBe(true);
  });
});

describe('DataView column actions', () => {
  afterEach(() => TestBed.resetTestingModule());

  it.each([
    { height: 700, scrolls: false },
    { height: 220, scrolls: true }
  ])('only scrolls beyond 80% of a $height px viewport', async ({ height, scrolls }) => {
    const originalSize = { width: window.innerWidth, height: window.innerHeight };
    const styles = document.createElement('style');
    styles.textContent = '.ngs-menu-panel { --ngs-menu-item-height: 36px; }';
    document.head.append(styles);
    try {
      await page.viewport(800, height);
      const fixture = await create({ withColumnSettings: true });
      fixture.nativeElement.querySelector('[aria-label="Name column actions"]').click();
      await fixture.whenStable();

      const menu = document.querySelector<HTMLElement>('.cdk-overlay-container .ngs-menu-panel')!;
      const content = menu.querySelector<HTMLElement>('.ngs-menu-content')!;
      expect(content.textContent).toContain('Reset Columns');
      expect(content.clientHeight).toBeGreaterThan(0);
      expect(content.scrollHeight > content.clientHeight).toBe(scrolls);
      expect(menu.offsetHeight).toBeLessThanOrEqual(Math.round(height * 0.8));
    } finally {
      TestBed.resetTestingModule();
      styles.remove();
      await page.viewport(originalSize.width, originalSize.height);
    }
  });
});

describe('DataView column filtering', () => {
  afterEach(() => TestBed.resetTestingModule());
  it('combines column filters with quick search and resets the page', async () => {
    const f = await create({ withPagination: true, pageIndex: 2 });
    f.componentRef.setInput('columnDefs', [{ field: 'name', name: 'Name', filter: { type: 'text' } }]); await f.whenStable();
    f.componentInstance.setColumnFilter('name', { type: 'text', operator: 'endsWith', value: '9' }); await f.whenStable();
    expect(f.componentInstance.pageIndex()).toBe(0);
    f.componentInstance.selectAll(); expect(f.componentInstance.getSelection().rows.map(r => r.id)).toEqual([9,19,29]);
    f.componentInstance.api.search('Row 29'); await f.whenStable();
    f.componentInstance.unselectAll(); f.componentInstance.selectAll(); expect(f.componentInstance.getSelection().rows.map(r => r.id)).toEqual([29]);
    f.componentInstance.clearFilters(); await f.whenStable(); expect(f.componentInstance.columnFilters()).toEqual({});
  });
  it('passes the exact serialized column filter model to server datasources', async () => {
    const requests: any[] = [];
    const f = await create({ rowModelType: 'serverSide', datasource: { getItems: (p: any) => { requests.push(p); p.successCallback([], 0); } } });
    const filter = { type: 'text' as const, operator: 'startsWith' as const, value: 'Row' };
    f.componentInstance.setColumnFilter('name', filter); await f.whenStable(); expect(requests.at(-1).columnFilters).toEqual({ name: filter });
  });
});

describe('DataView saved views', () => {
  afterEach(() => TestBed.resetTestingModule());
  it('restores column order, visibility, width, pinning, sort, filters and page size', async () => {
    const f = await create({ withSavedViews: true, columnDefs: [{ field: 'id', name: 'ID' }, { field: 'name', name: 'Name', filter: { type: 'text' } }] });
    const state = { ...f.componentInstance.getState(), columns: [{ field: 'name', visible: true, width: 222, pinned: true, pinAlign: 'end' as const }, { field: 'id', visible: false }], sort: { active: 'name', direction: 'desc' as const }, pageSize: 20 };
    f.componentInstance.setState(state); f.componentInstance.setColumnFilter('name', { type: 'text', operator: 'endsWith', value: '9' }); await f.whenStable();
    const saved = f.componentInstance.saveView('Nines'); f.componentInstance.clearFilters(); f.componentInstance.applyView(null); await f.whenStable();
    f.componentInstance.applyView(saved.id); await f.whenStable();
    expect(f.componentInstance.getSnapshot()).toEqual([{ field: 'name', visible: true, width: '222px', pinned: true, pinAlign: 'end' }, { field: 'id', visible: false, width: undefined, pinned: false, pinAlign: undefined }]);
    expect(f.componentInstance.sortState().direction).toBe('desc'); expect(f.componentInstance.pageSize()).toBe(20);
    expect(f.componentInstance.columnFilters()['name']).toMatchObject({ value: '9' });
    f.componentInstance.renameView(saved.id, 'Renamed'); expect(f.componentInstance.savedViews()[0].name).toBe('Renamed');
    f.componentInstance.deleteView(saved.id); expect(f.componentInstance.savedViews()).toEqual([]);
  });
  it('persists named views through an injectable storage and restores the active query', async () => {
    const storage = new Map<string,string>();
    TestBed.configureTestingModule({ providers: [{ provide: (await import('../config')).DATA_VIEW_CONFIG, useValue: { viewStorage: { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, value) } } }] });
    const first = await create({ viewStorageKey: 'test-view' }); first.componentInstance.api.search('Row 29'); await first.whenStable();
    first.componentInstance.saveView('Last'); await first.whenStable(); first.destroy();
    const next = await create({ viewStorageKey: 'test-view' }, false); await next.whenStable();
    expect(next.componentInstance.search()).toBe('Row 29'); expect(next.componentInstance.savedViews()[0].name).toBe('Last');
  });
  it('isolates saved views and the active view when changing storage keys', async () => {
    const storage = new Map<string, string>();
    TestBed.configureTestingModule({
      providers: [{
        provide: (await import('../config')).DATA_VIEW_CONFIG,
        useValue: {
          viewStorage: {
            getItem: (key: string) => storage.get(key) ?? null,
            setItem: (key: string, value: string) => storage.set(key, value),
          },
        },
      }],
    });
    const fixture = await create({ viewStorageKey: 'first-dataset' }, false);
    const view = fixture.componentInstance;
    const firstView = view.saveView('First dataset view');
    await fixture.whenStable();

    fixture.componentRef.setInput('viewStorageKey', 'second-dataset');
    await fixture.whenStable();
    expect(view.savedViews()).toEqual([]);
    expect(view.activeViewId()).toBeNull();
    expect(JSON.parse(storage.get('second-dataset')!).views).toEqual([]);

    fixture.componentRef.setInput('viewStorageKey', 'first-dataset');
    await fixture.whenStable();
    expect(view.savedViews().map(item => item.name)).toEqual(['First dataset view']);
    expect(view.activeViewId()).toBe(firstView.id);
  });
});

describe('DataView accessible grid workflows', () => {
  afterEach(() => TestBed.resetTestingModule());
  it('navigates virtual rows, extends selection, and owns pinned cells as one logical row', async () => {
    const rows = Array.from({ length: 1000 }, (_, id) => ({ id, name: `Record ${id}` }));
    const f = await create({ data: rows, getRowId: (r: any) => r.id, withSelection: true, ariaLabel: 'Records', columnDefs: [
      { field: 'id', name: 'ID', width: 100, pinned: true }, { field: 'name', name: 'Name', width: 300 }
    ] });
    const viewport = f.nativeElement.querySelector('.grid-body-center') as HTMLElement;
    viewport.style.position = 'relative'; viewport.style.height = '240px'; viewport.style.width = '600px';
    await f.whenStable();
    const root = f.nativeElement.querySelector('[role="grid"]') as HTMLElement; root.focus();
    await userEvent.keyboard('{ArrowDown}'); await userEvent.keyboard(' '); await f.whenStable();
    expect(f.componentInstance.getSelection().rowIds).toEqual([1]);
    await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}'); await f.whenStable();
    expect(f.componentInstance.getSelection().rowIds).toEqual([1,2]);
    expect(root.querySelector('input[type="checkbox"]')?.getAttribute('aria-label')).toBe('Select rows in current selection scope');
    expect(root.querySelector('input[aria-label="Select row 1"]')).toBeTruthy();
    expect(root.getAttribute('aria-rowcount')).toBe('1001'); expect(root.getAttribute('aria-colcount')).toBe('3');
    const row = root.querySelector('[role="row"][aria-rowindex="4"]')!;
    const owned = row.getAttribute('aria-owns')!.split(' ');
    expect(owned).toHaveLength(3); expect(owned.every(id => !!document.getElementById(id))).toBe(true);
    await userEvent.keyboard('{Control>}{End}{/Control}'); await f.whenStable();
    const activeId = root.getAttribute('aria-activedescendant')!;
    expect(document.getElementById(activeId)?.getAttribute('aria-colindex')).toBe('3');
    expect(document.getElementById(activeId)?.closest('[role="row"]')?.getAttribute('aria-rowindex')).toBe('1001');
    expect(root.querySelectorAll('[role="row"]').length).toBeLessThan(1000);
  });
  it('resizes headers using a labelled keyboard separator and clamps to column limits', async () => {
    const f = await create({ columnDefs: [{ field: 'name', name: 'Name', width: 100, minWidth: 60, maxWidth: 120, resizable: true }] });
    const handle = f.nativeElement.querySelector('[role="separator"]') as HTMLElement; handle.focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}'); await f.whenStable();
    expect(f.componentInstance.getSnapshot()[0].width).toBe('120px');
    await userEvent.keyboard('{Home}'); await f.whenStable(); expect(f.componentInstance.getSnapshot()[0].width).toBe('60px');
    expect(handle.getAttribute('aria-label')).toBe('Resize Name');
  });
  it('opens a real filter dialog, applies its field, then removes the active chip', async () => {
    const f = await create({ columnDefs: [{ field: 'name', name: 'Name', filter: { type: 'text' } }] });
    (f.nativeElement.querySelector('button[aria-label="Filter Name"]') as HTMLButtonElement).click(); await f.whenStable();
    const dialog = document.querySelector('ngs-data-view-column-filter-dialog')!;
    await userEvent.fill(dialog.querySelector('input')!, '29');
    [...dialog.querySelectorAll<HTMLButtonElement>('button')].find(b => b.textContent?.trim() === 'Apply filter')!.click(); await f.whenStable();
    expect(f.componentInstance.columnFilters()['name']).toMatchObject({ value: '29' });
    (f.nativeElement.querySelector('button[aria-label^="Remove filter"]') as HTMLButtonElement).click(); await f.whenStable();
    expect(f.componentInstance.columnFilters()).toEqual({});
  });
});

describe('DataView request and mode regressions', () => {
  afterEach(() => TestBed.resetTestingModule());
  it('keeps pending requests alive when an equivalent filter object is passed again', async () => {
    const requests: any[] = [];
    const f = await create({ rowModelType: 'serverSide', datasource: { getItems: (p: any) => { requests.push(p); } } });
    const filter = { type: 'text' as const, operator: 'contains' as const, value: 'Record' };
    f.componentInstance.setColumnFilter('name', filter); await f.whenStable(); const pending = requests.at(-1); const count = requests.length;
    f.componentInstance.setColumnFilter('name', { ...filter }); await f.whenStable();
    expect(requests.length).toBe(count); expect(pending.signal.aborted).toBe(false);
    pending.successCallback([{ id: 1, name: 'Record' }], 1); await f.whenStable(); expect(f.componentInstance.loadStatus()).toBe('ready');
  });
  it('switches row models and invalidates callbacks from the previous datasource', async () => {
    const requests: any[] = []; const datasource = { getItems: (p: any) => { requests.push(p); } };
    const f = await create(); f.componentRef.setInput('datasource', datasource); f.componentRef.setInput('rowModelType', 'serverSide'); await f.whenStable();
    const pending = requests.at(-1); expect(f.componentInstance.loadStatus()).toBe('loading');
    f.componentRef.setInput('rowModelType', 'clientSide'); await f.whenStable(); expect(pending.signal.aborted).toBe(true);
    pending.successCallback([{ id: 999, name: 'Wrong source' }], 1); await f.whenStable(); expect(f.nativeElement.textContent).not.toContain('Wrong source');
    expect(f.componentInstance.loadStatus()).toBe('ready');
  });
});

describe('DataView empty and saved-view interactions', () => {
  afterEach(() => TestBed.resetTestingModule());
  it('keeps labelled headers and filter controls reachable when no rows match', async () => {
    const f = await create({ columnDefs: [{ field: 'name', name: 'Name', sortable: true, filter: { type: 'text' } }] });
    f.componentInstance.setColumnFilter('name', { type: 'text', operator: 'equals', value: 'Missing' }); await f.whenStable();
    expect(f.nativeElement.querySelector('[role="grid"]')).toBeTruthy();
    expect(f.nativeElement.querySelector('[role="columnheader"]')).toBeTruthy();
    expect(f.nativeElement.querySelector('button[aria-label="Filter Name"]')).toBeTruthy();
    expect(f.nativeElement.querySelector('[role="grid"]').getAttribute('aria-rowcount')).toBe('1');
    expect(f.nativeElement.querySelector('[role="grid"]').getAttribute('aria-activedescendant')).toBeNull();
    expect(f.nativeElement.textContent).toContain('No data matches the selected filters.');
    f.componentRef.setInput('emptyFilterResultsText', 'Nothing found');
    await f.whenStable();
    expect(f.nativeElement.textContent).toContain('Nothing found');
  });
});

describe('DataView external pagination and named-view UI', () => {
  afterEach(() => TestBed.resetTestingModule());
  it('synchronizes an external paginator when filters reduce results', async () => {
    const { Paginator } = await import('@ngstarter-ui/components/paginator');
    TestBed.configureTestingModule({ imports: [DataView, Paginator] });
    const paginator = TestBed.createComponent(Paginator); paginator.autoDetectChanges(); await paginator.whenStable();
    const f = await create({ withPagination: true, pageIndex: 2, paginator: paginator.componentInstance }, false);
    expect(paginator.componentInstance.length).toBe(30); expect(paginator.componentInstance.pageIndex).toBe(2);
    f.componentInstance.api.search('Row 29'); await f.whenStable();
    expect(paginator.componentInstance.length).toBe(1); expect(paginator.componentInstance.pageIndex).toBe(0);
  });
  it('saves a named view through the actual menu and dialog', async () => {
    const { By } = await import('@angular/platform-browser'); const { MenuTrigger } = await import('@ngstarter-ui/components/menu');
    const f = await create({ withSavedViews: true });
    const trigger = f.debugElement.queryAll(By.directive(MenuTrigger)).find(el => el.nativeElement.getAttribute('aria-label') === 'View actions')!;
    trigger.injector.get(MenuTrigger).openMenu(); await f.whenStable();
    [...document.querySelectorAll<HTMLButtonElement>('.cdk-overlay-container button')].find(b => b.textContent?.trim() === 'Save current view')!.click(); await f.whenStable();
    const dialog = document.querySelector('ngs-data-view-saved-view-dialog')!; await userEvent.fill(dialog.querySelector('input')!, 'My queue');
    [...dialog.querySelectorAll<HTMLButtonElement>('button')].find(b => b.textContent?.trim() === 'Save')!.click(); await f.whenStable();
    expect(f.componentInstance.savedViews()[0].name).toBe('My queue'); expect(f.componentInstance.activeViewId()).toBe(f.componentInstance.savedViews()[0].id);
    expect(f.nativeElement.textContent).not.toContain('Unsaved changes');
  });
});

describe('DataView view comparison', () => {
  afterEach(() => TestBed.resetTestingModule());
  it('normalizes numeric widths and property order before marking a view dirty', async () => {
    const f = await create({ withSavedViews: true, columnDefs: [{ field: 'name', name: 'Name', width: 180 }] });
    f.componentInstance.savedViews.set([{ id: 'v', name: 'Sized', state: { version: 1,
      columns: [{ width: 180, visible: true, field: 'name' }], sort: { direction: 'asc', active: 'name' }, search: '', columnFilters: {}, pageSize: 10 } }]);
    f.componentInstance.applyView('v'); await f.whenStable();
    expect((f.componentInstance as any).dirtyView()).toBe(false);
    f.componentInstance.pageSize.set(20); await f.whenStable(); expect((f.componentInstance as any).dirtyView()).toBe(true);
  });
});

describe('DataView large columnar data', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('bounds the DOM and reaches the final column and row with compressed scrolling', async () => {
    const rowCount = 1_000_000;
    const columnCount = 16_384;
    const fixture = await create({
      rowHeight: 50,
      columnarSource: {
        rowCount, columns: { id: Int32Array.from({ length: rowCount }, (_, index) => index) },
      },
      columnDefs: [
        { field: 'id', name: 'ID', width: 96, pinned: true },
        ...Array.from({ length: columnCount - 1 }, (_, index) => ({
          field: `col${index + 1}`, name: `Column ${index + 1}`, width: 96, resizable: true,
        })),
      ],
    });
    const root = fixture.nativeElement as HTMLElement;
    root.style.width = '640px';
    const grid = root.querySelector<HTMLElement>('[role="grid"]')!;
    const scroller = grid.querySelector<HTMLElement>('.scrollable-content')!;
    const lastRow = () => grid.querySelector<HTMLElement>(`.grid-body-center [data-row-index="${rowCount - 1}"]`);
    const lastHeader = () => grid.querySelector<HTMLElement>(`[role="columnheader"][aria-colindex="${columnCount}"]`);

    await expect.poll(() => scroller.clientWidth).toBeGreaterThan(0);
    expect(grid.getAttribute('aria-rowcount')).toBe(String(rowCount + 1));
    expect(grid.getAttribute('aria-colcount')).toBe(String(columnCount));
    expect(scroller.scrollHeight).toBeLessThan(rowCount * 50);
    expect(grid.querySelectorAll('[role="columnheader"]').length).toBeLessThan(20);
    expect(grid.querySelectorAll('[role="gridcell"]').length).toBeLessThan(400);

    fixture.componentInstance.api.scrollToRow(500_001);
    await expect.poll(() => {
      const row = grid.querySelector<HTMLElement>('.grid-body-center [data-row-index="500001"]');
      return row && Math.round(row.getBoundingClientRect().top - scroller.getBoundingClientRect().top);
    }).toBe(0);

    scroller.scrollTop = scroller.scrollHeight;
    await expect.poll(() => lastRow()?.getAttribute('aria-rowindex')).toBe(String(rowCount + 1));
    await expect.poll(() => {
      const row = lastRow();
      return row && Math.round(row.getBoundingClientRect().bottom - scroller.getBoundingClientRect().bottom);
    }).toBe(0);

    grid.focus();
    await userEvent.keyboard('{Control>}{End}{/Control}');
    await expect.poll(() => lastHeader()?.textContent).toContain(`Column ${columnCount - 1}`);
    const pinned = grid.querySelector<HTMLElement>(`.grid-body-left [data-row-index="${rowCount - 1}"]`)!;
    const active = grid.querySelector<HTMLElement>(`#${grid.getAttribute('aria-activedescendant')}`)!;
    expect(pinned.textContent).toContain('999999');
    expect(pinned.getBoundingClientRect().top).toBe(lastRow()?.getBoundingClientRect().top);
    expect(active.getAttribute('aria-colindex')).toBe(String(columnCount));
    expect(Math.round(active.getBoundingClientRect().right)).toBe(Math.round(lastHeader()!.getBoundingClientRect().right));
    expect(grid.querySelectorAll('[role="gridcell"]').length).toBeLessThan(400);
  });

  it('applies the latest worker sort and filter, retaining the source buffers', async () => {
    const rowCount = 1_000_000;
    const ids = Int32Array.from({ length: rowCount }, (_, index) => rowCount - index - 1);
    const fixture = await create({
      columnarSource: { rowCount, columns: { id: ids }, searchFields: ['id'] },
      columnDefs: [{ field: 'id', name: 'ID', width: 120, sortable: true, filter: { type: 'number' } }],
    });
    const view = fixture.componentInstance;
    view.sortState.set({ active: 'id', direction: 'asc' });
    await fixture.whenStable();
    view.api.setColumnFilter('id', { type: 'number', operator: 'between', value: 100, to: 102 });
    await expect.poll(() => fixture.nativeElement.querySelector('[role="grid"]').getAttribute('aria-rowcount')).toBe('4');
    expect([...fixture.nativeElement.querySelectorAll('[role="gridcell"]')].map(cell => (cell as HTMLElement).textContent?.trim()))
      .toEqual(['100', '101', '102']);

    view.api.search('101');
    await expect.poll(() => fixture.nativeElement.querySelector('[role="grid"]').getAttribute('aria-rowcount')).toBe('2');
    expect(fixture.nativeElement.querySelector('[role="gridcell"]').textContent.trim()).toBe('101');
    expect(view.error()).toBeNull();
    expect(ids.length).toBe(rowCount);
    expect(ids[0]).toBe(999_999);
  });

  it('sorts and filters a generated column by its original row index', async () => {
    const rowCount = 1_000_000;
    const score = { kind: 'sequence', start: 8, step: 7, modulo: 10 } as const;
    const fixture = await create({
      columnarSource: {
        rowCount,
        columns: { id: Int32Array.from({ length: rowCount }, (_, index) => index), score },
      },
      columnDefs: [
        { field: 'id', name: 'ID', width: 96, pinned: true, filter: { type: 'number' } },
        { field: 'score', name: 'Score', width: 120, sortable: true, filter: { type: 'number' } },
      ],
    });
    const view = fixture.componentInstance;
    const grid = (fixture.nativeElement as HTMLElement).querySelector('[role="grid"]')!;
    const values = (field: string) => Array.from(
      grid.querySelectorAll(`[role="gridcell"][data-column-field="${field}"]`),
      cell => cell.textContent?.trim(),
    );
    expect(values('score').slice(0, 3)).toEqual(['8', '5', '2']);

    view.sortState.set({ active: 'score', direction: 'desc' });
    await expect.poll(() => values('score')[0], { timeout: 4000 }).toBe('9');

    view.api.setColumnFilter('id', { type: 'number', operator: 'between', value: 1, to: 6 });
    view.api.setColumnFilter('score', { type: 'number', operator: 'between', value: 2, to: 6 });
    await expect.poll(() => grid.getAttribute('aria-rowcount'), { timeout: 4000 }).toBe('5');
    expect(values('id')).toEqual(['4', '1', '5', '2']);
    expect(values('score')).toEqual(['6', '5', '3', '2']);
    expect(view.error()).toBeNull();
  });
});
