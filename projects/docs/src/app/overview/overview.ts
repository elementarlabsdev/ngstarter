import { ChangeDetectionStrategy, Component, computed, ElementRef, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@ngstarter-ui/components/button';
import { Card, CardContent, CardFooter } from '@ngstarter-ui/components/card';
import { FormField, IconPrefix, TextSuffix } from '@ngstarter-ui/components/form-field';
import { Icon } from '@ngstarter-ui/components/icon';
import { Input } from '@ngstarter-ui/components/input';
import { Layout, LayoutHeader, LayoutContent } from '@ngstarter-ui/components/layout';
import { ScrollbarArea } from '@ngstarter-ui/components/scrollbar-area';
import { Kbd } from '@ngstarter-ui/components/kbd';
import { Segmented, SegmentedButton, SegmentedIconDirective } from '@ngstarter-ui/components/segmented';
import { catalogGroups } from '../navigation/component-catalog';
import { ComponentPreview } from '../component-preview/component-preview';

const featured = [
  'button', 'input', 'avatar', 'chips', 'calendar', 'segmented', 'micro-chart', 'checkbox',
  'slide-toggle', 'color-switcher', 'progress-bar', 'badge', 'select', 'pin-input', 'alert', 'kbd',
];

const normalize = (value: string) => value.toLowerCase().replace(/[\s-]+/g, '');
const catalog = catalogGroups.flatMap(group => group.items.map(item => ({
  ...item,
  category: group.category,
  keywords: normalize(item.title + ' ' + item.id),
  rank: featured.includes(item.id) ? featured.indexOf(item.id) : featured.length,
}))).sort((a, b) => a.rank - b.rank || a.title.localeCompare(b.title, 'en'));

@Component({
  imports: [
    RouterLink, Button, Card, CardContent, CardFooter, FormField, IconPrefix, TextSuffix, Icon,
    Input, Kbd, Layout, LayoutHeader, LayoutContent, ScrollbarArea, Segmented, SegmentedButton, SegmentedIconDirective, ComponentPreview,
  ],
  host: { '(document:keydown)': 'focusSearch($event)' },
  templateUrl: './overview.html',
  styleUrl: './overview.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Overview {
  readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');
  readonly categories = ['All components', ...catalogGroups.map(group => group.category)];
  readonly category = signal(this.categories[0]);
  readonly query = signal('');
  readonly view = signal<'grid' | 'list'>('grid');
  readonly items = computed(() => {
    const query = normalize(this.query());
    const category = this.category();
    return catalog.filter(item =>
      (category === this.categories[0] || category === item.category) && item.keywords.includes(query)
    );
  });

  focusSearch(event: KeyboardEvent) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.search().nativeElement.focus();
      this.search().nativeElement.select();
    }
  }

  reset() {
    this.query.set('');
    this.category.set(this.categories[0]);
    this.search().nativeElement.focus();
  }
}
