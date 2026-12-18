import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Icon } from '@ngstarter-ui/components/icon';
import { Button } from '@ngstarter-ui/components/button';
import { Menu, MenuItem, MenuTrigger } from '@ngstarter-ui/components/menu';

@Component({
  selector: 'app-basic-menu-example',
  imports: [
    Icon,
    Button,
    MenuTrigger,
    MenuItem,
    Menu
  ],
  templateUrl: './basic-menu-example.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './basic-menu-example.scss'
})
export class BasicMenuExample {

}
