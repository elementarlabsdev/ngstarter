import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { DataViewCellRenderer, DataViewColumnDef } from '@ngstarter-ui/components/data-view';
import { Avatar } from '@ngstarter-ui/components/avatar';
import { Chip } from '@ngstarter-ui/components/chips';
import { Menu, MenuItem, MenuTrigger } from '@ngstarter-ui/components/menu';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';

export interface PipelineRow {
  id: number;
  deal: string;
  company: string;
  owner: string;
  image: string;
  stage: string;
  updated: number;
  amount: number;
}

@Component({
  selector: 'app-aero-deal-cell',
  imports: [Avatar, Chip, Menu, MenuItem, MenuTrigger, Button, Icon, DatePipe, CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './aero-deal-cell.html',
})
export class AeroDealCell implements DataViewCellRenderer {
  readonly cellRenderer = 'pipeline';
  readonly component = () => Promise.resolve(AeroDealCell);
  readonly element = input<PipelineRow>();
  readonly columnDef = input<DataViewColumnDef>();
  readonly fieldData = input();
}
