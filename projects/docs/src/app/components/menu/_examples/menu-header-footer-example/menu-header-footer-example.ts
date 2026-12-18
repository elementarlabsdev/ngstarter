import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Icon } from '@ngstarter-ui/components/icon';
import { Button } from '@ngstarter-ui/components/button';
import { Menu, MenuFooter, MenuHeader, MenuItem, MenuTrigger } from '@ngstarter-ui/components/menu';

@Component({
  selector: 'app-menu-header-footer-example',
  imports: [
    Icon,
    Button,
    MenuTrigger,
    MenuItem,
    Menu,
    MenuHeader,
    MenuFooter
  ],
  templateUrl: './menu-header-footer-example.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './menu-header-footer-example.scss'
})
export class MenuHeaderFooterExample {

}
