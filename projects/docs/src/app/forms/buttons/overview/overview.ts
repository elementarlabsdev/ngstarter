import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Playground } from '@meta/playground/playground';
import { ButtonSizesExample } from '../_examples/button-sizes-example/button-sizes-example';
import { BasicButtonsExample } from '../_examples/basic-buttons-example/basic-buttons-example';
import { StrokedButtonsExample } from '../_examples/stroked-buttons-example/stroked-buttons-example';
import { FlatButtonsExample } from '../_examples/flat-buttons-example/flat-buttons-example';
import { IconButtonsExample } from '../_examples/icon-buttons-example/icon-buttons-example';
import { ButtonLoadingExample } from '../_examples/button-loading-example/button-loading-example';
import {
  ButtonsWithInteractiveDisabledExample
} from '../_examples/buttons-with-interactive-disabled-example/buttons-with-interactive-disabled-example';
import { TonalButtonsExample } from '../_examples/tonal-buttons-example/tonal-buttons-example';
import { HideTextOnMobileExample } from '../_examples/hide-text-on-mobile-example/hide-text-on-mobile-example';

@Component({
  imports: [
    Playground,
    ButtonSizesExample,
    BasicButtonsExample,
    StrokedButtonsExample,
    FlatButtonsExample,
    IconButtonsExample,
    ButtonLoadingExample,
    ButtonsWithInteractiveDisabledExample,
    TonalButtonsExample,
    HideTextOnMobileExample
  ],
  templateUrl: './overview.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './overview.scss'
})
export class Overview {

}
