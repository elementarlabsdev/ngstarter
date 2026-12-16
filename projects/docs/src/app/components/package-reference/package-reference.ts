import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Page } from '../../@meta/page/page';
import { PageTitleDirective } from '../../@meta/page/page-title.directive';
import { PageContentDirective } from '../../@meta/page/page-content.directive';

interface PackageEntry {
  name: string;
  importPath: string;
  purpose: string;
  useWhen: string;
  selectors: string[];
  exportedSymbols: string[];
  inputs: string[];
  outputs: string[];
}

@Component({
  imports: [Page, PageTitleDirective, PageContentDirective],
  templateUrl: './package-reference.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PackageReference {
  private readonly route = inject(ActivatedRoute).snapshot;
  readonly title = this.route.title;
  readonly registry = httpResource<{ components: PackageEntry[] }>(() => '/ai/component-registry.json');
  readonly entry = computed(() => this.registry.hasValue()
    ? this.registry.value().components.find(item => item.name === this.route.data['packageId'])
    : undefined);
  readonly sections = computed(() => {
    const item = this.entry();
    return item ? [
      { title: 'Selectors', values: item.selectors },
      { title: 'Inputs', values: item.inputs },
      { title: 'Outputs', values: item.outputs },
      { title: 'Exports', values: item.exportedSymbols },
    ].filter(section => section.values.length) : [];
  });
}
