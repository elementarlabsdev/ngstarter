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
      name: 'state',
      description: 'The file status. Paused uploads keep the last progress value.',
      type: 'ready | uploading | uploaded | paused | error | rejected',
      default: 'uploading'
    },
    {
      name: 'size',
      description: 'The size of the file',
      type: 'number',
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
      name: 'uploadCancel',
      description: 'Requests cancellation. Stop the transfer and reset the area state in your application.'
    },
    {
      name: 'fileSelected',
      description: 'Emitted when a file is selected'
    }
  ];
}
