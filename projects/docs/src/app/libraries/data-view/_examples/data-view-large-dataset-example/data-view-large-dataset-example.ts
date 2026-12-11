import { afterNextRender, ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Button } from '@ngstarter-ui/components/button';
import { DataView } from '@ngstarter-ui/components/data-view';
import type {
  DataViewColumnarColumn,
  DataViewColumnarSource,
  DataViewColumnDef,
} from '@ngstarter-ui/components/data-view';
import { FormField } from '@ngstarter-ui/components/form-field';
import { Input } from '@ngstarter-ui/components/input';

const rowCount = 1_000_000;
const columnCount = 16_384;

interface DemoDataset {
  source: DataViewColumnarSource;
  columnDefs: DataViewColumnDef[];
}

function createDataset(): DemoDataset {
  const id = new Int32Array(rowCount);
  const amount = new Float64Array(rowCount);

  for (let index = 0; index < rowCount; index++) {
    id[index] = index + 1;
    amount[index] = ((index * 37) % rowCount) / 100;
  }

  const columns: Record<string, DataViewColumnarColumn> = { id, amount };
  const formatColumnNumber = new Intl.NumberFormat('en-US');
  const columnDefs: DataViewColumnDef[] = [
    { field: 'id', name: 'ID', width: 112, pinned: true, sortable: true },
    {
      field: 'amount',
      name: 'Amount',
      width: 180,
      sortable: true,
      resizable: true,
      filter: { type: 'number' },
    },
  ];

  for (let columnNumber = 3; columnNumber <= columnCount; columnNumber++) {
    const field = `column${columnNumber}`;
    columns[field] = { kind: 'sequence', start: 31 + columnNumber * 137, step: 31, modulo: 10_000 };
    columnDefs.push({
      field,
      name: `Column ${formatColumnNumber.format(columnNumber)}`,
      width: 208,
      sortable: true,
      filter: { type: 'number' },
    });
  }

  return { source: { rowCount, columns, searchFields: ['id'] }, columnDefs };
}

@Component({
  selector: 'app-data-view-large-dataset-example',
  imports: [Button, DataView, FormField, FormsModule, Input],
  templateUrl: './data-view-large-dataset-example.html',
  styleUrl: './data-view-large-dataset-example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataViewLargeDatasetExample {
  protected readonly search = signal('');
  protected readonly dataset = signal<DemoDataset | null>(null);

  constructor() {
    afterNextRender(() => this.dataset.set(createDataset()));
  }
}
