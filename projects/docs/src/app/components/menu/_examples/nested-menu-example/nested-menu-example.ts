import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Icon } from '@ngstarter-ui/components/icon';
import { Menu, MenuItem, MenuTrigger } from '@ngstarter-ui/components/menu';
import { Button } from '@ngstarter-ui/components/button';

@Component({
  selector: 'app-nested-menu-example',
  imports: [
    Icon,
    MenuTrigger,
    MenuItem,
    Menu,
    Button
  ],
  templateUrl: './nested-menu-example.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './nested-menu-example.scss'
})
export class NestedMenuExample {

}
