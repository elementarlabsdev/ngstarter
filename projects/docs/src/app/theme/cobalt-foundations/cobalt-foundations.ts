import { CdkCopyToClipboard } from '@angular/cdk/clipboard';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import { Chip } from '@ngstarter-ui/components/chips';
import { Button } from '@ngstarter-ui/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@ngstarter-ui/components/card';
import { FormField, IconPrefix } from '@ngstarter-ui/components/form-field';
import { Icon } from '@ngstarter-ui/components/icon';
import { Input } from '@ngstarter-ui/components/input';
import { Tooltip } from '@ngstarter-ui/components/tooltip';

@Component({
  selector: 'app-cobalt-foundations',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Chip,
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
    Tooltip,
  ],
  templateUrl: './cobalt-foundations.html',
  styleUrl: './cobalt-foundations.scss',
})
export class CobaltFoundations {
  private readonly host = inject(ElementRef<HTMLElement>);
  readonly tokens = signal<Record<string, string>>({});
  readonly filter = signal('');
  readonly copied = signal('');
  readonly visible = computed(() => {
    const search = this.filter().toLowerCase().trim();
    return Object.entries(this.tokens()).filter(
      ([key, value]) => key.includes(search) || value.toLowerCase().includes(search),
    );
  });
  readonly palette = [
    ['Primary', 'color-primary'],
    ['On primary', 'color-on-primary'],
    ['Selected', 'state-selected-bg'],
    ['Hover', 'button-filled-hover-bg'],
    ['Pressed', 'button-filled-pressed-bg'],
    ['Muted', 'color-on-surface-variant'],
    ['Canvas', 'color-background'],
    ['Surface', 'color-surface'],
    ['Input', 'field-bg'],
    ['Divider', 'color-border'],
    ['Outline', 'color-outline-variant'],
    ['Ink', 'color-on-surface'],
  ];
  readonly statuses = ['info', 'review', 'success', 'warning', 'danger'] as const;
  readonly samples = [
    ['Display', '44 / 52', '800'],
    ['Page heading', '34 / 42', '800'],
    ['Card title', '24 / 32', '800'],
    ['Action', '15 / 20', '700'],
    ['Body text', '16 / 24', '500'],
    ['Caption', '14 / 20', '600'],
  ];
  readonly corners = [
    ['Check', 'xs', '6'],
    ['Small', 'sm', '11'],
    ['Button', 'md', '14'],
    ['Row', 'lg', '16'],
    ['Card', 'xl', '24'],
    ['Pill', 'full', 'Full'],
  ];
  readonly spacing = [4, 8, 12, 16, 20, 24, 32, 48];
  readonly icons = [
    'aero:house',
    'aero:search',
    'aero:sliders-horizontal',
    'aero:bell',
    'aero:settings',
    'aero:user-round',
    'aero:plus',
    'aero:mail',
    'aero:layout-dashboard',
    'aero:calendar',
    'aero:folder',
    'aero:archive',
    'aero:chart-no-axes-column',
    'aero:clock',
    'aero:circle-check',
    'aero:triangle-alert',
  ];
  readonly motion = [
    ['Lucide', '16 / 20 / 24 px'],
    ['Stroke', '1.85 / 24 px'],
    ['Color', '140 ms'],
    ['Slide', '200 ms'],
  ];
  constructor() {
    // Each scheme has its own host. Read the compiled theme after Angular applies the scope.
    afterNextRender(() => {
      const styles = getComputedStyle(this.host.nativeElement);
      const keys = Array.from(styles)
        .filter((key) => key.startsWith('--ngs-'))
        .sort();
      this.tokens.set(
        Object.fromEntries(keys.map((key) => [key, styles.getPropertyValue(key).trim()])),
      );
    });
  }
}
