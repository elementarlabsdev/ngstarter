import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Avatar } from '@ngstarter-ui/components/avatar';
import { Popover, PopoverTriggerForDirective } from '@ngstarter-ui/components/popover';

@Component({
  selector: 'app-avatar-with-images-example',
  templateUrl: './avatar-with-images-example.html',
  imports: [
    Popover,
    PopoverTriggerForDirective,
    Avatar
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './avatar-with-images-example.scss'
})
export class AvatarWithImagesExample {

}
