import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import { ColorSwitcher } from '@ngstarter-ui/components/color-switcher';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-brand-colors-as-form-control-example',
  imports: [
    ColorSwitcher,
    FormsModule
  ],
  templateUrl: './brand-colors-as-form-control-example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './brand-colors-as-form-control-example.scss'
})
export class BrandColorsAsFormControlExample {
  readonly selectedColor = signal('');

  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement;
    afterNextRender({ read: () => {
      const colors = getComputedStyle(host).getPropertyValue('--ngs-swatch-colors').trim().split(/\s+/);
      this.selectedColor.set(colors[5] ?? '');
    } });
  }
}
