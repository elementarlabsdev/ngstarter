import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import type { AvatarSize } from '../types';

@Component({
  selector: 'ngs-avatar-more,[ngs-avatar-more]',
  exportAs: 'ngsAvatarMore',
  imports: [],
  templateUrl: './avatar-more.html',
  styleUrl: './avatar-more.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    '[attr.data-ngs-size]': 'size()',
    'class': 'ngs-avatar-more'
  }
})
export class AvatarMore {
  readonly size = input<AvatarSize>();
}
