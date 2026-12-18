import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Icon } from '@ngstarter-ui/components/icon';
import { Button } from '@ngstarter-ui/components/button';
import { Menu, MenuItem, MenuTrigger, MenuDivider } from '@ngstarter-ui/components/menu';

@Component({
  selector: 'app-menu-divider-example',
  imports: [
    Icon,
    Button,
    MenuTrigger,
    MenuItem,
    Menu,
    MenuDivider
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './menu-divider-example.html'
})
export class MenuDividerExample {

}
