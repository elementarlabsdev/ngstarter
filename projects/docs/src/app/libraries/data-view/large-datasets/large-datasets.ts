import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Page } from '@meta/page/page';
import { PageContentDirective } from '@meta/page/page-content.directive';
import { PageTitleDirective } from '@meta/page/page-title.directive';
import { Playground } from '@meta/playground/playground';
import { DataViewLargeDatasetExample } from '../_examples/data-view-large-dataset-example/data-view-large-dataset-example';

@Component({
  selector: 'app-data-view-large-datasets',
  imports: [Page, PageContentDirective, PageTitleDirective, Playground, DataViewLargeDatasetExample],
  templateUrl: './large-datasets.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataViewLargeDatasets {}
