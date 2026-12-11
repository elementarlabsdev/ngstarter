import { dataViewDateKey, matchDataViewFilter } from './filters';
import type {
  DataViewColumnarColumn,
  DataViewColumnarSource,
  DataViewColumnarValue,
  DataViewFilterModel,
} from './types';

export interface ColumnarQueryResult {
  indexes: Uint32Array;
  /** Membership by source row index, when the query has filtering conditions. */
  included: Uint8Array | null;
}

interface ColumnarQuery {
  rowCount: number;
  columns: ReadonlyMap<string, DataViewColumnarColumn>;
  sortField: string;
  direction: 'asc' | 'desc' | '';
  filters: DataViewFilterModel;
  searchFields: readonly string[];
  words: string[];
}

function readColumnValue(
  column: DataViewColumnarColumn | undefined,
  index: number,
): DataViewColumnarValue {
  if (column && 'kind' in column) {
    const value = column.start + index * column.step;
    return column.modulo === undefined ? value : value % column.modulo;
  }
  return column?.[index];
}

export class ColumnarRows<T> {
  readonly length: number;
  private readonly fields: string[];

  constructor(
    readonly source: DataViewColumnarSource,
    private readonly indexes: WeakMap<object, number>,
  ) {
    if (!Number.isInteger(source.rowCount) || source.rowCount < 0 || source.rowCount > 0xffffffff) {
      throw new RangeError('DataView columnar rowCount must be an unsigned 32-bit integer');
    }
    this.length = source.rowCount;
    this.fields = Object.keys(source.columns);
    for (const field of this.fields) {
      const column = source.columns[field];
      if ('kind' in column && (
        !Number.isFinite(column.start) || !Number.isFinite(column.step) ||
        (column.modulo !== undefined && (!Number.isFinite(column.modulo) || column.modulo <= 0))
      )) {
        throw new RangeError(`Invalid DataView columnar sequence: ${field}`);
      }
    }
  }

  at(index: number): T {
    const { columns } = this.source;
    const fields = this.fields;
    const row = new Proxy({}, {
      get(target, field, receiver) {
        return Object.hasOwn(columns, field)
          ? readColumnValue(columns[field as string], index)
          : Reflect.get(target, field, receiver);
      },
      has: (target, field) => Object.hasOwn(columns, field) || Reflect.has(target, field),
      ownKeys: () => fields,
      getOwnPropertyDescriptor(_target, field) {
        if (Object.hasOwn(columns, field)) {
          return { configurable: true, enumerable: true, value: readColumnValue(columns[field as string], index) };
        }
        return undefined;
      },
      set: () => false,
      deleteProperty: () => false,
      defineProperty: () => false,
      preventExtensions: () => false,
    });
    this.indexes.set(row, index);
    return row as T;
  }

  query(search: string, filters: DataViewFilterModel, sort: { active: string; direction: 'asc' | 'desc' | '' }): ColumnarQuery | null {
    const words = search ? search.split(/\s+/) : [];
    const searchFields = words.length ? this.source.searchFields ?? this.fields : [];
    const sortField = sort.direction && Object.hasOwn(this.source.columns, sort.active) ? sort.active : '';
    const filterFields = Object.keys(filters);
    if (!this.length || (!words.length && !filterFields.length && !sortField)) return null;

    // Only send the columns the query needs. The caller retains ownership of its buffers.
    const columns = new Map<string, DataViewColumnarColumn>();
    for (const field of [...searchFields, ...filterFields, sortField]) {
      if (Object.hasOwn(this.source.columns, field)) columns.set(field, this.source.columns[field]);
    }
    return { rowCount: this.length, columns, sortField, direction: sort.direction, filters, searchFields, words };
  }
}

type WorkerScope = {
  onmessage: ((event: MessageEvent<ColumnarQuery>) => void) | null;
  postMessage(data: ColumnarQueryResult, transfer: Transferable[]): void;
};

// This function runs in a classic worker. Pass dependencies explicitly so the library
// can ship a self-contained worker without requiring consumers to copy a separate asset.
function installColumnarWorker(
  scope: WorkerScope,
  matches: typeof matchDataViewFilter,
  dateKey: typeof dataViewDateKey,
  readValue: typeof readColumnValue,
): void {
  scope.onmessage = ({ data }) => {
    const { rowCount, columns, filters, searchFields, words, sortField, direction } = data;
    const conditions = Object.entries(filters).map(([field, filter]) => ({
      column: columns.get(field), filter,
    }));
    const searchable = searchFields.map(field => columns.get(field));
    const indexes = new Uint32Array(rowCount);
    const included = conditions.length || words.length ? new Uint8Array(Math.ceil(rowCount / 8)) : null;
    let count = 0;
    for (let index = 0; index < rowCount; index++) {
      if (!conditions.every(({ column, filter }) => matches(readValue(column, index), filter, dateKey))) continue;
      if (words.length && !words.every(word => searchable.some(column =>
        String(readValue(column, index) ?? '').toLowerCase().includes(word)))) continue;
      indexes[count++] = index;
      if (included) included[index >>> 3] |= 1 << (index & 7);
    }

    const result = indexes.subarray(0, count);
    const column = columns.get(sortField);
    if (direction && column) {
      const compare = new Intl.Collator().compare;
      const multiplier = direction === 'asc' ? 1 : -1;
      result.sort((left, right) => {
        const a = readValue(column, left);
        const b = readValue(column, right);
        if (typeof a === 'number' && typeof b === 'number') return (a - b) * multiplier;
        return compare(String(a), String(b)) * multiplier;
      });
    }
    const transfer = included ? [indexes.buffer, included.buffer] : [indexes.buffer];
    scope.postMessage({ indexes: result, included }, transfer);
  };
}

export function runColumnarQuery(
  query: ColumnarQuery,
  complete: (result: ColumnarQueryResult) => void,
  fail: (error: unknown) => void,
): () => void {
  const script = new Blob(
    [`(${installColumnarWorker})(self, ${matchDataViewFilter}, ${dataViewDateKey}, ${readColumnValue});`],
    { type: 'text/javascript' },
  );
  const url = URL.createObjectURL(script);
  let worker: Worker | undefined;
  const cleanup = () => {
    if (worker) {
      worker.onmessage = null;
      worker.onerror = null;
      worker.onmessageerror = null;
      worker.terminate();
      worker = undefined;
    }
    URL.revokeObjectURL(url);
  };

  try {
    worker = new Worker(url);
    worker.onmessage = ({ data }: MessageEvent<ColumnarQueryResult>) => { cleanup(); complete(data); };
    worker.onerror = (event) => { cleanup(); fail(new Error(event.message || 'Could not run the DataView worker')); };
    worker.onmessageerror = () => { cleanup(); fail(new Error('Could not read the DataView worker result')); };
    worker.postMessage(query);
    return cleanup;
  } catch (error) {
    cleanup();
    throw error;
  }
}
