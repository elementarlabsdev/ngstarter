import { Component, ChangeDetectionStrategy } from '@angular/core';
import {
  Cell,
  CellDef,
  ColumnDef,
  HeaderCell,
  HeaderCellDef,
  HeaderRow,
  HeaderRowDef,
  Row,
  RowDef,
  Table
} from '@ngstarter-ui/components/table';

@Component({
  imports: [
    Table,
    HeaderCellDef,
    HeaderCell,
    Cell,
    CellDef,
    ColumnDef,
    HeaderRowDef,
    RowDef,
    HeaderRow,
    Row
  ],
  templateUrl: './api.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './api.scss',
})
export class Api {
  uploadAreaProperties = [
    {
      name: 'accept',
      description: 'Optional comma-separated MIME types, wildcards or extensions for both browsing and dropping.',
      type: 'string',
      default: 'All files'
    },
    {
      name: 'maxFileSize',
      description: 'Maximum bytes per file. Zero means no limit. Mixed selections keep the valid files.',
      type: 'number',
      default: '0'
    },
    {
      name: 'state',
      description: 'Display a transfer or validation state. Drag previews and local validation are automatic.',
      type: 'idle | rejected | too-large | uploading',
      default: 'idle'
    },
    {
      name: 'size',
      description: 'Total bytes for the current transfer or rejected file.',
      type: 'number',
      default: '0'
    },
    {
      name: 'progress',
      description: 'Transfer completion percentage from 0 to 100.',
      type: 'number',
      default: '0'
    },
    {
      name: 'disabled',
      description: 'Prevent browsing and dropping files.',
      type: 'boolean',
      default: 'false'
    },
    {
      name: 'allowHover',
      description: 'Whether to allow hover state',
      type: 'boolean',
      default: 'true'
    },
    {
      name: 'multiple',
      description: 'Whether to allow multiple files',
      type: 'boolean',
      default: 'false'
    }
  ];

  fileProperties = [
    {
      name: 'view',
      description: 'Layout of ngs-files-grid. Supports two-way binding with [(view)].',
      type: 'gallery | compact | focus',
      default: 'gallery'
    },
    {
      name: 'showViewSwitcher',
      description: 'Show the layout selector in the ngs-files-grid header.',
      type: 'boolean',
      default: 'true'
    },
    {
      name: 'preview',
      description: 'Optional image URL on ngs-grid-file. Gallery uses a document icon if no preview is available.',
      type: 'string',
      default: 'undefined'
    },
    {
      name: 'name',
      description: 'Display name, also used for accessible action labels.',
      type: 'string',
      default: 'Required'
    },
    {
      name: 'showHeader',
      description: 'Show the title, count, Add files button and empty message on ngs-file-list and ngs-files-grid.',
      type: 'boolean',
      default: 'true'
    },
    {
      name: 'showControls',
      description: 'Show the default or projected actions on ngs-file and ngs-grid-file.',
      type: 'boolean',
      default: 'true'
    },
    {
      name: 'state',
      description: 'The file status. Paused uploads keep the last progress value.',
      type: 'ready | uploading | uploaded | paused | error | rejected',
      default: 'uploading'
    },
    {
      name: 'size',
      description: 'Display size, for example 2.4 MB. Use formatFileSize for byte counts.',
      type: 'string | number',
      default: 'undefined'
    },
    {
      name: 'progress',
      description: 'The upload progress (0-100)',
      type: 'number',
      default: '0'
    },
    {
      name: 'progressingMessage',
      description: 'The message to show during progress',
      type: 'string',
      default: 'undefined'
    },
    {
      name: 'errorMessage',
      description: 'The error message to show',
      type: 'string',
      default: 'undefined'
    },
    {
      name: 'remainingTime',
      description: 'The remaining time for the upload',
      type: 'string',
      default: 'undefined'
    }
  ];

  uploadTriggerProperties = [
    {
      name: 'multiple',
      description: 'Whether to allow multiple files',
      type: 'boolean',
      default: 'false'
    }
  ];

  events = [
    {
      name: 'viewChange',
      description: 'Emitted when a user changes the layout of ngs-files-grid.'
    },
    {
      name: 'uploadCancel',
      description: 'Requests cancellation. Stop the transfer and reset the area state in your application.'
    },
    {
      name: 'fileSelected',
      description: 'Emitted after file selection. On a list or grid, append the selection. On a file, replace the rejected file.'
    },
    {
      name: 'fileAction',
      description: 'ngs-file or ngs-grid-file requests upload, pause, resume, retry or remove. The application owns the transfer and list.'
    }
  ];
}
