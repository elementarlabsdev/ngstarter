import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Icon } from '@ngstarter-ui/components/icon';
import { Button } from '@ngstarter-ui/components/button';
import { Menu, MenuHeading, MenuItem, MenuTrigger } from '@ngstarter-ui/components/menu';

@Component({
  selector: 'app-menu-heading-example',
  imports: [
    Icon,
    Button,
    MenuTrigger,
    MenuItem,
    Menu,
    MenuHeading
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './menu-heading-example.html'
})
export class MenuHeadingExample {

}
