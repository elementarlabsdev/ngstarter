import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import { ColorSwitcher } from '@ngstarter-ui/components/color-switcher';

@Component({
  selector: 'app-basic-brand-colors-example',
  imports: [
    ColorSwitcher
  ],
  templateUrl: './basic-brand-colors-example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './basic-brand-colors-example.scss'
})
export class BasicBrandColorsExample {
  readonly selectedColor = signal('');

  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement;
    afterNextRender({ read: () => {
      const colors = getComputedStyle(host).getPropertyValue('--ngs-swatch-colors').trim().split(/\s+/);
      this.selectedColor.set(colors[1] ?? '');
    } });
  }
}
