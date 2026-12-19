import { Component, ChangeDetectionStrategy } from '@angular/core';
import {
  Avatar,
  AvatarGroup,
  AvatarMore,
  AvatarTotal
} from '@ngstarter-ui/components/avatar';
import { Popover, PopoverTriggerForDirective } from '@ngstarter-ui/components/popover';
import { List, ListItem, ListItemAvatar } from '@ngstarter-ui/components/list';

@Component({
  selector: 'app-grouped-and-total-avatars-example',
  templateUrl: './grouped-and-total-avatars-example.html',
  imports: [
    Popover,
    PopoverTriggerForDirective,
    Avatar,
    AvatarGroup,
    AvatarMore,
    AvatarTotal,
    List,
    ListItem,
    ListItemAvatar
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './grouped-and-total-avatars-example.scss'
})
export class GroupedAndTotalAvatarsExample {

}
