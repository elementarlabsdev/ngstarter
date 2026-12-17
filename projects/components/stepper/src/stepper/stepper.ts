import { booleanAttribute, Component, computed, contentChildren, input, ChangeDetectionStrategy, QueryList, ViewChildren } from '@angular/core';
import { CdkStepHeader, CdkStepper } from '@angular/cdk/stepper';
import { Step } from '../step/step';
import { StepLabel } from '../step-label';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ngs-stepper',
  exportAs: 'ngsStepper',
  standalone: true,
  imports: [CommonModule, CdkStepHeader],
  templateUrl: './stepper.html',
  styleUrl: './stepper.scss',
  providers: [
    {
      provide: CdkStepper,
      useExisting: Stepper,
    },
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    class: 'ngs-stepper',
  },
})
export class Stepper extends CdkStepper {
  // CDK expects a QueryList. Our headers live in the stepper view, outside projected step content.
  @ViewChildren(CdkStepHeader) declare _stepHeader: QueryList<CdkStepHeader>;

  headerPosition = input<'top' | 'bottom'>('top');
  labelPosition = input<'top' | 'bottom'>('top');
  stickyHeader = input(false, { transform: booleanAttribute });
  hideHeaderBorder = input(false, { transform: booleanAttribute });

  // Use a separate signal for template iteration to avoid overriding CdkStepper's QueryList `_steps`.
  readonly stepItems = contentChildren(Step, { descendants: true });
  readonly _stepLabels = contentChildren(StepLabel, { descendants: true });
  readonly isFirstStep = computed(() => this.selectedIndex === 0);
  readonly isLastStep = computed(() => this.selectedIndex >= this.stepItems().length - 1);

  override ngAfterContentInit() {
    super.ngAfterContentInit();
  }
}
