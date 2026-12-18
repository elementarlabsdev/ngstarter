import { Component, inject, input, ChangeDetectionStrategy } from '@angular/core';
import { TabPanelApiService } from '../tab-panel-api.service';
import { TabPanelNav } from '../tab-panel-nav/tab-panel-nav';
import { TAB_PANEL_NAV } from '../types';
import { NavigationActionDirective, Ripple } from '@ngstarter-ui/components/core';

@Component({
  selector: 'ngs-tab-panel-item',
  exportAs: 'ngsTabPanelItem',
  templateUrl: './tab-panel-item.html',
  styleUrl: './tab-panel-item.scss',
  hostDirectives: [
    Ripple,
    { directive: NavigationActionDirective, inputs: ['disabled'] },
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    'class': 'ngs-tab-panel-item',
    '[class.is-active]': 'api.isActive(this.for())',
    '[attr.aria-pressed]': 'api.isActive(this.for())',
    '(click)': '_handleClick()'
  }
})
export class TabPanelItem {
  readonly api = inject(TabPanelApiService);
  private _nav = inject<TabPanelNav>(TAB_PANEL_NAV, { optional: true });

  for = input<any>(this._nav ? this._nav.nextId++ : null);

  protected _handleClick() {
    const id = this.for();
    if (id == null) {
      return;
    }

    this.api.activate(id);
  }
}
