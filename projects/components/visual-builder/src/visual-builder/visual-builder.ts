import { booleanAttribute, ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ngs-visual-builder',
  templateUrl: './visual-builder.html',
  styleUrl: './visual-builder.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.is-preview]': 'preview()',
    '[class.is-readonly]': 'readonly()',
    '[class.is-invalid]': '!!errorText()',
  },
})
export class VisualBuilder {
  readonly emptyText = input('Add an element');
  readonly errorText = input('');
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly preview = input(false, { transform: booleanAttribute });
}
