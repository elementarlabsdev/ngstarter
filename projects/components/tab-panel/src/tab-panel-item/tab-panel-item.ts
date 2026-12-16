import { Component, inject, input, ChangeDetectionStrategy } from '@angular/core';
import { TabPanelApiService } from '../tab-panel-api.service';
import { TabPanelNav } from '../tab-panel-nav/tab-panel-nav';
import { TAB_PANEL_NAV } from '../types';
import { Ripple } from '@ngstarter-ui/components/core';

@Component({
  selector: 'ngs-tab-panel-item',
  exportAs: 'ngsTabPanelItem',
  templateUrl: './tab-panel-item.html',
  styleUrl: './tab-panel-item.scss',
  hostDirectives: [
    Ripple
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    'class': 'ngs-tab-panel-item',
    '[class.is-active]': 'api.isActive(this.for())',
    'role': 'button',
    'tabindex': '0',
    '[attr.aria-pressed]': 'api.isActive(this.for())',
    '(keydown)': '_handleKey($event)',
    '(click)': '_handleClick()'
  }
})
export class TabPanelItem {
  readonly api = inject(TabPanelApiService);
  private _nav = inject<TabPanelNav>(TAB_PANEL_NAV, { optional: true });

  for = input<any>(this._nav ? this._nav.nextId++ : null);

  protected _handleKey(event: KeyboardEvent) {
    if (event.currentTarget !== event.target || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    if (!event.repeat) this._handleClick();
  }

  protected _handleClick() {
    const id = this.for();
    if (id == null) {
      return;
    }

    this.api.activate(id);
  }
}
