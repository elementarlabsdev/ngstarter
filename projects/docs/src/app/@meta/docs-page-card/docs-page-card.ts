import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Card } from '@ngstarter-ui/components/card';

@Component({
  selector: 'app-docs-page-card',
  imports: [Card, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngs-card class="docs-page" [class.not-prose]="false">
      <router-outlet/>
    </ngs-card>
  `,
  styleUrl: './docs-page-card.scss',
})
export class DocsPageCard {}
