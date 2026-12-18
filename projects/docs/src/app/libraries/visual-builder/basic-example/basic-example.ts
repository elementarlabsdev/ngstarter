import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';
import { Input } from '@ngstarter-ui/components/input';
import { VisualBuilder } from '@ngstarter-ui/components/visual-builder';

@Component({
  selector: 'app-basic-example',
  imports: [Button, Icon, Input, VisualBuilder],
  templateUrl: './basic-example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './basic-example.scss',
})
export class BasicExample {
  readonly locked = signal(false);
  readonly populated = signal(true);
  readonly bold = signal(true);
  readonly italic = signal(false);
  readonly zoom = signal(100);
  readonly title = signal('Launch page');

  reset() {
    this.title.set('Launch page');
    this.bold.set(true);
    this.italic.set(false);
    this.zoom.set(100);
    this.populated.set(true);
  }
}
