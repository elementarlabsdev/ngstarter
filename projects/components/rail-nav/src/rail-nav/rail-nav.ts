import { Component, forwardRef, input, linkedSignal, ChangeDetectionStrategy } from '@angular/core';
import { RAIL_NAV, RailNavAPI } from '../types';

@Component({
  selector: 'ngs-rail-nav',
  exportAs: 'ngsRailNav',
  imports: [],
  templateUrl: './rail-nav.html',
  styleUrl: './rail-nav.scss',
  providers: [
    {
      provide: RAIL_NAV,
      useExisting: forwardRef(() => RailNav),
    }
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    'class': 'ngs-rail-nav'
  }
})
export class RailNav {
  activeKey = input();

  private readonly _activeKey = linkedSignal(() => this.activeKey());

  readonly api: RailNavAPI = {
    activateItem: (key: any) => {
      this._activeKey.set(key);
    },
    getActiveKey: () => this._activeKey(),
    isActive: (key: any) => key === this._activeKey(),
  };
}
