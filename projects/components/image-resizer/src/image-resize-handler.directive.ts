import { Directive, ElementRef, inject, input, output, Renderer2 } from '@angular/core';

@Directive({
  selector: '[ngsImageResizeHandler]',
  host: {
    'tabindex': '0',
    'role': 'slider',
    '(pointerdown)': 'start($event)',
    '(pointermove)': 'move($event)',
    '(lostpointercapture)': 'stop()',
    '(keydown)': 'onKey($event)',
  },
})
export class ImageResizeHandlerDirective {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);
  private drag?: { x: number; width: number; factor: number };

  readonly maxWidth = input.required<number>();
  readonly minWidth = input.required<number>();
  readonly targetElement = input.required<HTMLElement>();
  readonly direction = input.required<'left' | 'right'>();
  readonly dimensionsChanged = output();

  private factor(): number {
    const rtl = getComputedStyle(this.element.nativeElement).direction === 'rtl';
    return (this.direction() === 'left') !== rtl ? 1 : -1;
  }

  protected start(event: PointerEvent): void {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    this.element.nativeElement.setPointerCapture(event.pointerId);
    this.drag = { x: event.clientX, width: this.targetElement().getBoundingClientRect().width, factor: this.factor() };
  }

  protected move(event: PointerEvent): void {
    if (!this.drag || !event.isPrimary) return;
    this.resize(this.drag.width + (event.clientX - this.drag.x) * this.drag.factor);
  }

  protected stop(): void {
    this.drag = undefined;
  }

  protected onKey(event: KeyboardEvent): void {
    const step = event.shiftKey ? 10 : 1;
    let width = this.targetElement().getBoundingClientRect().width;
    switch (event.key) {
      case 'Home': width = this.minWidth(); break;
      case 'End': width = this.maxWidth(); break;
      case 'ArrowRight': width += step * this.factor(); break;
      case 'ArrowLeft': width -= step * this.factor(); break;
      case 'ArrowUp': width += step; break;
      case 'ArrowDown': width -= step; break;
      default: return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.resize(width);
  }

  private resize(width: number): void {
    const target = this.targetElement();
    const next = Math.min(this.maxWidth(), Math.max(this.minWidth(), width));
    if (next <= 0 || Math.abs(next - target.getBoundingClientRect().width) < 0.01) return;
    this.renderer.setStyle(target, 'width', next + 'px');
    this.dimensionsChanged.emit();
  }
}
