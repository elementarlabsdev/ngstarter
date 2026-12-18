import { booleanAttribute, Component, input, TemplateRef, ChangeDetectionStrategy } from '@angular/core';
import { ProgressSpinner } from '@ngstarter-ui/components/spinner';
import { ProgressBar } from '@ngstarter-ui/components/progress-bar';
import { NgTemplateOutlet } from '@angular/common';

@Component({
  selector: 'ngs-screen-loader',
  exportAs: 'ngsScreenLoader',
  imports: [
    ProgressBar,
    ProgressSpinner,
    NgTemplateOutlet
  ],
  templateUrl: './screen-loader.html',
  styleUrl: './screen-loader.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    'class': 'ngs-screen-loader not-prose',
    '[class.is-opened]': 'opened()',
    '[attr.aria-hidden]': '!opened()'
  }
})
export class ScreenLoader {
  opened = input(false, {
    transform: booleanAttribute
  });

  message = input<string | TemplateRef<any> | null>(null);

  protected isTemplateRef(value: any): value is TemplateRef<any> {
    return value instanceof TemplateRef;
  }
}
