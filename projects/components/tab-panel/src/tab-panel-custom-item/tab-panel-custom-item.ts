import { Component, inject, input, ChangeDetectionStrategy } from '@angular/core';
import { NavigationActionDirective } from '@ngstarter-ui/components/core';
import { TabPanelApiService } from '../tab-panel-api.service';

@Component({
  selector: 'ngs-tab-panel-custom-item',
  exportAs: 'ngsTabPanelCustomItem',
  templateUrl: './tab-panel-custom-item.html',
  styleUrl: './tab-panel-custom-item.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  hostDirectives: [{ directive: NavigationActionDirective, inputs: ['disabled'] }],
  host: {
    'class': 'ngs-tab-panel-custom-item',
    '[class.is-active]': 'for() != null && api.isActive(for())',
    '[attr.aria-pressed]': 'for() == null ? null : api.isActive(for())',
    '(click)': '_handleClick()'
  }
})
export class TabPanelCustomItem {
  readonly api = inject(TabPanelApiService);

  for = input<any>();

  protected _handleClick() {
    const id = this.for();
    if (id == null) {
      return;
    }

    this.api.activate(id);
  }
}
