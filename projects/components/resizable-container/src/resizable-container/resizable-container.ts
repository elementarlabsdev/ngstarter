import {
  ChangeDetectionStrategy, Component, ElementRef, inject, input,
  numberAttribute, output, Renderer2, viewChild,
} from '@angular/core';

@Component({
  selector: 'ngs-resizable-container',
  exportAs: 'ngsResizableContainer',
  templateUrl: './resizable-container.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './resizable-container.scss',
  host: { 'class': 'ngs-resizable-container' },
})
export class ResizableContainer {
  private readonly renderer = inject(Renderer2);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private drag?: { id: number; x: number; width: number; direction: number };

  readonly handlerRef = viewChild.required<ElementRef<HTMLButtonElement>>('handler');
  readonly minWidth = input(0, { transform: numberAttribute });
  readonly resized = output<{ width: number }>();

  protected start(event: PointerEvent): void {
    if (event.button !== 0 || this.drag) return;
    this.handlerRef().nativeElement.setPointerCapture(event.pointerId);
    this.drag = {
      id: event.pointerId,
      x: event.clientX,
      width: this.element.getBoundingClientRect().width,
      direction: this.direction(),
    };
  }

  protected move(event: PointerEvent): void {
    if (this.drag?.id !== event.pointerId) return;
    this.resize(this.drag.width + (event.clientX - this.drag.x) * this.drag.direction);
  }

  protected stop(event: PointerEvent): void {
    if (this.drag?.id === event.pointerId) this.drag = undefined;
  }

  protected handleKey(event: KeyboardEvent): void {
    const step = event.shiftKey ? 32 : 8;
    const width = this.element.getBoundingClientRect().width;
    switch (event.key) {
      case 'ArrowLeft': this.resize(width - step * this.direction()); break;
      case 'ArrowRight': this.resize(width + step * this.direction()); break;
      case 'Home': this.resize(this.minWidth()); break;
      case 'End': this.resize(Infinity); break;
      default: return;
    }
    event.preventDefault();
  }

  private direction(): number {
    return getComputedStyle(this.element).direction === 'rtl' ? -1 : 1;
  }

  private resize(requested: number): void {
    // Angular custom element wrappers can be inline or display: contents.
    let parent = this.element.parentElement;
    while (parent && ['inline', 'contents'].includes(getComputedStyle(parent).display)) {
      parent = parent.parentElement;
    }
    if (!parent) return;
    const style = getComputedStyle(parent);
    const available = parent.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    if (available <= 0) return;
    const handle = this.handlerRef().nativeElement.offsetWidth;
    const width = Math.min(available, Math.max(handle, this.minWidth(), requested));
    this.renderer.setStyle(this.element, 'width', width + 'px');
    this.resized.emit({ width });
  }
}
