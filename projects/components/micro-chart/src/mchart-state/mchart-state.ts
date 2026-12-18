import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Skeleton, SkeletonCircle } from '@ngstarter-ui/components/skeleton';

@Component({
  selector: 'ngs-mchart-state',
  imports: [Skeleton, SkeletonCircle],
  templateUrl: './mchart-state.html',
  styleUrl: './mchart-state.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MchartState {
  readonly loading = input.required<boolean>();
  readonly emptyText = input.required<string>();
}
