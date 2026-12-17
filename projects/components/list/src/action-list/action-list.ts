import { Component, ChangeDetectionStrategy } from '@angular/core';
import { List } from '../list/list';

@Component({
  selector: 'ngs-action-list',
  exportAs: 'ngsActionList',
  templateUrl: './action-list.html',
  styleUrls: ['../list/list.scss', './action-list.scss'],
  host: {
    'class': 'ngs-action-list ngs-list',
    '[attr.aria-disabled]': 'disabled()',
    '[attr.inert]': 'disabled() ? "" : null',
  },
  providers: [
    { provide: List, useExisting: ActionList }
  ],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionList extends List {
}
