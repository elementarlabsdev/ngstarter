import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ngs-event',
  exportAs: 'ngsEvent',
  templateUrl: './event.html',
  styleUrl: './event.scss',
  host: {
    'class': 'ngs-event',
    '[attr.data-tone]': 'tone()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Event {
  readonly tone = input<'info' | 'review' | 'success' | 'warning' | 'danger'>();
}
