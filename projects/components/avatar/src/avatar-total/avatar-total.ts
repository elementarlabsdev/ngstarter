import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import type { AvatarSize } from '../types';

// DEPRECATED
@Component({
  selector: 'ngs-avatar-total,[ngs-avatar-total]',
  exportAs: 'ngsAvatarTotal',
  templateUrl: './avatar-total.html',
  styleUrl: './avatar-total.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    '[attr.data-ngs-size]': 'size()',
    'class': 'ngs-avatar-total'
  }
})
export class AvatarTotal {
  readonly size = input<AvatarSize>();
}
