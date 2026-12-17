import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Slider, SliderThumb } from '@ngstarter-ui/components/slider';
import { ProgressBar } from '@ngstarter-ui/components/progress-bar';

@Component({
  selector: 'app-buffer-progress-bar-example',
  imports: [
    ProgressBar,
    Slider,
    SliderThumb,
    FormsModule
  ],
  templateUrl: './buffer-progress-bar-example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './buffer-progress-bar-example.scss'
})
export class BufferProgressBarExample {
  readonly value = signal(40);
  readonly bufferValue = signal(60);
}
