import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ngs-visual-builder',
  templateUrl: './visual-builder.html',
  styleUrl: './visual-builder.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-preview]': 'preview()' },
})
export class VisualBuilder {
  readonly preview = input(false, { transform: booleanAttribute });
}
