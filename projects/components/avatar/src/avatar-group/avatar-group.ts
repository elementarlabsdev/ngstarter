import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import type { AvatarSize } from '../types';

@Component({
  selector: 'ngs-avatar-group',
  exportAs: 'ngsAvatarGroup',
  templateUrl: './avatar-group.html',
  styleUrl: './avatar-group.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    '[attr.data-ngs-size]': 'size()',
    'class': 'ngs-avatar-group'
  }
})
export class AvatarGroup {
  readonly size = input<AvatarSize>();
}
