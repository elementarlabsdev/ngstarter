import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'ngs-badge-content',
  template: `<bdi dir="ltr">{{ content }}</bdi>`,
  host: {
    '[attr.role]': 'description ? "img" : null',
    '[attr.aria-label]': 'description || null',
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './badge.scss',
})
export class BadgeContent {
  content: any;
  description = '';
}
