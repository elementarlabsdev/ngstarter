import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Card, CardContent, CardHeader, CardTitle } from '@ngstarter-ui/components/card';
import { FormField, IconPrefix } from '@ngstarter-ui/components/form-field';
import { Icon } from '@ngstarter-ui/components/icon';
import { Input } from '@ngstarter-ui/components/input';
import type { CatalogEntry } from '../cobalt-catalog/cobalt-catalog';

import { boards } from '../aero-boards';

@Component({
  selector: 'app-aero-gallery',
  imports: [Card, CardContent, CardHeader, CardTitle, FormField, IconPrefix, Input, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './aero-gallery.html',
})
export class AeroGallery {
  readonly scheme = input.required<string>();
  readonly entries = input.required<CatalogEntry[]>();
  readonly search = model('');
  readonly sheets = computed(() => {
    const query = this.search().trim().toLowerCase().replaceAll('-', ' ');
    const entries = new Map(this.entries().map((entry) => [entry.name, entry]));
    return boards
      .map((board) => {
        const page = board.page + (this.scheme() === 'dark' ? 1 : 0);
        const items = board.names
          .map((name) => entries.get(name))
          .filter((entry): entry is CatalogEntry => !!entry);
        return {
          title: board.title,
          image: 'assets/aero/Aero-' + String(page).padStart(2, '0') + '.png',
          items: board.title.toLowerCase().includes(query)
            ? items
            : items.filter(
                (entry) =>
                  entry.name.replaceAll('-', ' ').includes(query) ||
                  entry.title.toLowerCase().includes(query),
              ),
        };
      })
      .filter((board) => board.items.length);
  });
}
