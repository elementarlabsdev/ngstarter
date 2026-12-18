import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, contentChild, inject, output } from '@angular/core';
import { Button } from '@ngstarter-ui/components/button';
import { Segmented, SegmentedButton } from '@ngstarter-ui/components/segmented';
import { ColorSchemeAutoDirective } from '../color-scheme-auto.directive';
import { ColorSchemeDarkDirective } from '../color-scheme-dark.directive';
import { ColorSchemeLightDirective } from '../color-scheme-light.directive';
import { ColorScheme } from '../color-scheme.model';
import { ColorSchemeStore } from '../color-scheme.store';

@Component({
  selector: 'ngs-color-scheme-switcher',
  exportAs: 'ngsColorSchemeSwitcher',
  imports: [Button, Segmented, SegmentedButton, NgTemplateOutlet],
  templateUrl: './color-scheme-switcher.html',
  styleUrl: './color-scheme-switcher.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs-color-scheme-switcher',
    ngSkipHydration: 'true',
  },
})
export class ColorSchemeSwitcher {
  private readonly store = inject(ColorSchemeStore);
  private readonly lightRef = contentChild(ColorSchemeLightDirective);
  private readonly darkRef = contentChild(ColorSchemeDarkDirective);
  private readonly autoRef = contentChild(ColorSchemeAutoDirective);

  readonly colorScheme = computed(() => this.store.theme());
  readonly resolvedColorScheme = computed(() => this.store.resolvedTheme());
  readonly colorSchemeChanged = output<ColorScheme>();

  // Keep the compact two-state control for toolbars that supply just sun and moon icons.
  protected readonly compact = computed(() => !this.autoRef() && !!(this.lightRef() || this.darkRef()));
  protected readonly choices = ['light', 'auto', 'dark'] as const;
  private readonly icons = computed(() => ({
    light: this.lightRef()?.templateRef,
    auto: this.autoRef()?.templateRef,
    dark: this.darkRef()?.templateRef,
  }));

  protected iconFor(scheme: ColorScheme) {
    return this.icons()[scheme];
  }

  protected selectScheme(scheme: ColorScheme) {
    if (scheme === this.colorScheme()) return;
    this.store.setScheme(scheme);
    this.colorSchemeChanged.emit(this.store.theme());
  }
}
