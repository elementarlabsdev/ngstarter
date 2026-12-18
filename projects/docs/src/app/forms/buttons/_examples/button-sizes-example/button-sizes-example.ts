import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Button } from '@ngstarter-ui/components/button';
import { Icon } from '@ngstarter-ui/components/icon';

@Component({
  selector: 'app-button-sizes-example',
  imports: [Button, Icon],
  templateUrl: './button-sizes-example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonSizesExample {
  readonly sizes = ['sm', 'default', 'lg'] as const;
}
