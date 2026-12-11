import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Button } from '@ngstarter-ui/components/button';
import { Menu, MenuItem, MenuTrigger } from '@ngstarter-ui/components/menu';

@Component({
  selector: 'app-scrollable-nested-menu-example',
  imports: [Button, Menu, MenuItem, MenuTrigger],
  templateUrl: './scrollable-nested-menu-example.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScrollableNestedMenuExample {}
