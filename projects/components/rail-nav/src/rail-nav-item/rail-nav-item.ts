import { Component, inject, input, ChangeDetectionStrategy } from '@angular/core';
import { v7 as uuid } from 'uuid';
import { RAIL_NAV, RailNavComponent } from '../types';
import { NavigationActionDirective, Ripple } from '@ngstarter-ui/components/core';

@Component({
  selector: 'ngs-rail-nav-item,[ngs-rail-nav-item]',
  exportAs: 'ngsRailNavItem',
  templateUrl: './rail-nav-item.html',
  styleUrl: './rail-nav-item.scss',
  imports: [
    Ripple
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  hostDirectives: [{ directive: NavigationActionDirective, inputs: ['disabled'] }],
  host: {
    'class': 'ngs-rail-nav-item',
    '[class.is-active]': 'isActive',
    '[attr.aria-current]': 'isActive ? "page" : null',
    '(click)': 'click($event)'
  }
})
export class RailNavItem {
  protected _railNav = inject<RailNavComponent>(RAIL_NAV);

  key = input<string | number>(uuid());

  get isActive(): boolean {
    if (this.key() == null) {
      return false;
    }

    return this._railNav.api.isActive(this.key());
  }

  click(event: MouseEvent) {
    if (this.key() == null) {
      return;
    }

    this._railNav.api.activateItem(this.key());
  }
}
