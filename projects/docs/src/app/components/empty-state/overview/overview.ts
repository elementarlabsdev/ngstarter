import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Playground } from '@meta/playground/playground';
import {
  BasicEmptyStateExample
} from '../_examples/basic-empty-state-example/basic-empty-state-example';
import {
  EmptyStateWithImageExample
} from '../_examples/empty-state-with-image-example/empty-state-with-image-example';
import {
  EmptyStateWithIconExample
} from '../_examples/empty-state-with-icon-example/empty-state-with-icon-example';
import {
  EmptyStateWithActionsExample
} from '../_examples/empty-state-with-actions-example/empty-state-with-actions-example';
import {
  EmptyStateWithCustomIconExample
} from '../_examples/empty-state-with-custom-icon-example/empty-state-with-custom-icon-example';
import { EmptyStateInContainersExample } from '../_examples/empty-state-in-containers-example/empty-state-in-containers-example';

@Component({
  imports: [
    Playground,
    BasicEmptyStateExample,
    EmptyStateInContainersExample,
    EmptyStateWithImageExample,
    EmptyStateWithIconExample,
    EmptyStateWithActionsExample,
    EmptyStateWithCustomIconExample
  ],
  templateUrl: './overview.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './overview.scss'
})
export class Overview {

}
