import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Icon } from '@ngstarter-ui/components/icon';
import { Button } from '@ngstarter-ui/components/button';
import { Menu, MenuItem, MenuTrigger } from '@ngstarter-ui/components/menu';

@Component({
  selector: 'app-scrollable-nested-menu-example',
  imports: [Icon, Button, Menu, MenuItem, MenuTrigger],
  templateUrl: './scrollable-nested-menu-example.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScrollableNestedMenuExample {}
