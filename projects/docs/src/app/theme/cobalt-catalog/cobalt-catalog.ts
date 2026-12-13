import { CdkCopyToClipboard } from '@angular/cdk/clipboard';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { boards } from '../aero-boards';
import { RouterLink } from '@angular/router';
import { Button } from '@ngstarter-ui/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@ngstarter-ui/components/card';
import { FormField, IconPrefix } from '@ngstarter-ui/components/form-field';
import { Icon } from '@ngstarter-ui/components/icon';
import { Input } from '@ngstarter-ui/components/input';
import { Option, Select } from '@ngstarter-ui/components/select';
import { Tooltip } from '@ngstarter-ui/components/tooltip';

export interface CatalogEntry {
  name: string;
  title: string;
  importPath: string;
  docsPath: string | null;
  inputs: string[];
  cssTokens: string[];
  purpose: string;
}

@Component({
  selector: 'app-cobalt-catalog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Button,
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CdkCopyToClipboard,
    FormField,
    Icon,
    IconPrefix,
    Input,
    Option,
    RouterLink,
    Select,
    Tooltip,
  ],
  styleUrl: './cobalt-catalog.scss',
  templateUrl: './cobalt-catalog.html',
})
export class CobaltCatalog {
  private readonly host = inject(ElementRef<HTMLElement>);
  readonly entries = input.required<CatalogEntry[]>();
  readonly sections = input.required<{ id: string; label: string }[]>();
  readonly index = computed(() => {
    const shared = new Set(
      'core headless-editor headless-stepper input-validator layout overlay grid scrollbar-area resizable-container marquee image-designer thumbnail-maker image-zoom-viewer pdf-builder video-viewer'.split(
        ' ',
      ),
    );
    return this.entries().map((entry) => {
      const sheet = boards.find((board) => board.names.includes(entry.name));
      const number = sheet ? (sheet.page + 1) / 2 : 1;
      return {
        name: entry.name,
        section: this.sections()[number - 1].id,
        page: String(number).padStart(2, '0'),
        shared: shared.has(entry.name),
      };
    });
  });
  readonly selected = model.required<string>();
  readonly search = model.required<string>();
  readonly copied = signal('');
  readonly options = computed(() => {
    const query = this.search().trim().toLowerCase();
    return this.entries().filter(
      (entry) =>
        entry.title.toLowerCase().includes(query) ||
        entry.name.includes(query) ||
        entry.cssTokens.some((token) => token.includes(query)),
    );
  });
  readonly current = computed(
    () => this.options().find((entry) => entry.name === this.selected()) ?? this.options()[0],
  );
  private readonly styles = signal<CSSStyleDeclaration | null>(null);
  readonly tokens = computed(() =>
    this.current()?.cssTokens.map((key) => ({
      key,
      value: this.styles()?.getPropertyValue(key).trim(),
    })),
  );

  constructor() {
    afterNextRender(() => this.styles.set(getComputedStyle(this.host.nativeElement)));
  }
}
