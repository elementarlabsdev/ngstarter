import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import { ColorSwitcher } from '@ngstarter-ui/components/color-switcher';

@Component({
  selector: 'app-brand-colors-custom-colors-example',
  imports: [
    ColorSwitcher
  ],
  templateUrl: './brand-colors-custom-colors-example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './brand-colors-custom-colors-example.scss'
})
export class BrandColorsCustomColorsExample {
  readonly colors = signal<string[]>([]);
  readonly selectedColor = signal('');

  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement;
    afterNextRender({ read: () => {
      const colors = getComputedStyle(host).getPropertyValue('--example-colors').trim().split(/\s+/);
      this.colors.set(colors);
      this.selectedColor.set(colors[0] ?? '');
    } });
  }
}
