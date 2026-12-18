import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import { ColorSwitcher } from '@ngstarter-ui/components/color-switcher';

@Component({
  selector: 'app-brand-colors-disabled-example',
  imports: [
    ColorSwitcher
  ],
  templateUrl: './brand-colors-disabled-example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './brand-colors-disabled-example.scss'
})
export class BrandColorsDisabledExample {
  readonly selectedColor = signal('');

  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement;
    afterNextRender({ read: () => {
      const colors = getComputedStyle(host).getPropertyValue('--ngs-swatch-colors').trim().split(/\s+/);
      this.selectedColor.set(colors[1] ?? '');
    } });
  }
}
