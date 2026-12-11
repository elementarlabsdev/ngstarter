import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Playground } from '@meta/playground/playground';
import { BasicMenuExample } from '../_examples/basic-menu-example/basic-menu-example';
import { MenuWithIconsExample } from '../_examples/menu-with-icons-example/menu-with-icons-example';
import { NestedMenuExample } from '../_examples/nested-menu-example/nested-menu-example';
import { ScrollableNestedMenuExample } from '../_examples/scrollable-nested-menu-example/scrollable-nested-menu-example';
import { MenuPositioningExample } from '../_examples/menu-positioning-example/menu-positioning-example';
import { ContextMenuExample } from '../_examples/context-menu-example/context-menu-example';
import { LazyRenderingExample } from '../_examples/lazy-rendering-example/lazy-rendering-example';
import { MenuDividerExample } from '../_examples/menu-divider-example/menu-divider-example';
import { MenuHeadingExample } from '../_examples/menu-heading-example/menu-heading-example';
import {
  MenuHeaderFooterExample
} from '../_examples/menu-header-footer-example/menu-header-footer-example';
import { DataDrivenMenuExample } from '../_examples/data-driven-menu-example/data-driven-menu-example';

@Component({
  selector: 'app-overview',
  imports: [
    Playground,
    BasicMenuExample,
    MenuWithIconsExample,
    NestedMenuExample,
    ScrollableNestedMenuExample,
    MenuPositioningExample,
    ContextMenuExample,
    LazyRenderingExample,
    MenuDividerExample,
    MenuHeadingExample,
    MenuHeaderFooterExample,
    DataDrivenMenuExample
  ],
  templateUrl: './overview.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './overview.scss'
})
export class Overview {

}
