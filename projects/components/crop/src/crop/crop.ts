import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';

export interface CropSelection {
  shape: 'rectangle' | 'circle';
  pixels: {
    top: number;
    right: number;
    bottom: number;
    left: number;
    width: number;
    height: number;
  };
  percentages: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  containerWidth: number;
  containerHeight: number;
}

interface CropInset {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

type DragHandle =
  | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  | 'top' | 'right' | 'bottom' | 'left'
  | 'move';

@Component({
  selector: 'ngs-crop',
  templateUrl: './crop.html',
  styleUrl: './crop.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Crop {
  minWidth = input(100);
  minHeight = input(100);
  shape = input<'rectangle' | 'circle'>('rectangle');
  selectionApplied = output<CropSelection>();

  isCircle = computed(() => this.shape() === 'circle');
  selection = signal<CropInset>({ top: 20, right: 20, bottom: 20, left: 20 });

  private elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private activeDragHandle = signal<DragHandle | null>(null);
  private startDragPosition = signal<{ x: number; y: number } | null>(null);
  private startDragSelection = signal<CropInset | null>(null);

  protected readonly handles = computed<DragHandle[]>(() => {
    const corners: DragHandle[] = ['move', 'top-left', 'top-right', 'bottom-left', 'bottom-right'];
    return this.isCircle() ? corners : [...corners, 'top', 'right', 'bottom', 'left'];
  });

  private lastSize?: { width: number; height: number };

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(() => this.fitSelection());
      observer.observe(this.elementRef.nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });

    let previousShape: CropSelection['shape'] | undefined;
    afterRenderEffect(() => {
      const shape = this.shape();
      this.minWidth();
      this.minHeight();
      untracked(() => this.fitSelection(previousShape !== shape));
      previousShape = shape;
    });
  }

  private fitSelection(shapeChanged = false): void {
    const { width, height } = this.elementRef.nativeElement.getBoundingClientRect();
    if (!width || !height) return;

    const prev = this.lastSize;
    this.lastSize = { width, height };
    const current = this.selection();
    const scaleX = prev ? width / prev.width : 1;
    const scaleY = prev ? height / prev.height : 1;
    const minWidth = Math.min(width, this.minWidth());
    const minHeight = Math.min(height, this.minHeight());
    let w = Math.max(minWidth, width - (current.left + current.right) * scaleX);
    let h = Math.max(minHeight, height - (current.top + current.bottom) * scaleY);
    const centered = this.isCircle() && (shapeChanged || !prev);

    if (this.isCircle()) {
      const ideal = centered ? Math.min(width, height) * 0.8 : Math.min(w, h);
      w = h = Math.min(width, height, Math.max(minWidth, minHeight, ideal));
    }

    const centerX = centered ? width / 2 : (width + (current.left - current.right) * scaleX) / 2;
    const centerY = centered ? height / 2 : (height + (current.top - current.bottom) * scaleY) / 2;
    const left = Math.max(0, Math.min(width - w, centerX - w / 2));
    const top = Math.max(0, Math.min(height - h, centerY - h / 2));
    const next = { left, top, right: width - w - left, bottom: height - h - top };
    const changed = (Object.keys(next) as (keyof CropInset)[]).some(key => Math.abs(current[key] - next[key]) > 0.001);
    const resized = prev && (prev.width !== width || prev.height !== height);
    if (changed || resized || (shapeChanged && (prev || this.isCircle()))) {
      this.activeDragHandle.set(null);
      this.selection.set(next);
      this.emitSelection();
    }
  }

  selectionStyle = computed(() => ({
    top: `${this.selection().top}px`,
    right: `${this.selection().right}px`,
    bottom: `${this.selection().bottom}px`,
    left: `${this.selection().left}px`,
  }));

  onDragStart(event: PointerEvent, handle: DragHandle): void {
    if (event.button !== 0 || !event.isPrimary) return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    event.preventDefault();
    event.stopPropagation();
    this.activeDragHandle.set(handle);
    this.startDragPosition.set({ x: event.clientX, y: event.clientY });
    this.startDragSelection.set(this.selection());
  }

  onDragEnd(): void {
    if (!this.activeDragHandle()) {
      return;
    }
    this.activeDragHandle.set(null);
    this.emitSelection();
  }

  private emitSelection(): void {
    const hostEl = this.elementRef.nativeElement;
    const { width: containerWidth, height: containerHeight } = hostEl.getBoundingClientRect();

    if (containerWidth === 0 || containerHeight === 0) {
      return;
    }

    const { top, right, bottom, left } = this.selection();
    const width = containerWidth - left - right;
    const height = containerHeight - top - bottom;

    this.selectionApplied.emit({
      shape: this.shape(),
      pixels: {
        top,
        right,
        bottom,
        left,
        width,
        height,
      },
      percentages: {
        top: (top / containerHeight) * 100,
        right: (right / containerWidth) * 100,
        bottom: (bottom / containerHeight) * 100,
        left: (left / containerWidth) * 100,
      },
      containerWidth,
      containerHeight,
    });
  }

  onDrag(event: PointerEvent): void {
    const handle = this.activeDragHandle();
    if (!handle || !event.isPrimary) return;
    const start = this.startDragPosition()!;
    this.adjust(handle, this.startDragSelection()!, event.clientX - start.x, event.clientY - start.y);
  }

  protected onHandleKey(event: KeyboardEvent, handle: DragHandle): void {
    const step = event.shiftKey ? 10 : 1;
    const dx = event.key === 'ArrowRight' ? step : event.key === 'ArrowLeft' ? -step : 0;
    const dy = event.key === 'ArrowDown' ? step : event.key === 'ArrowUp' ? -step : 0;
    if (!dx && !dy) return;
    event.preventDefault();
    event.stopPropagation();
    this.adjust(handle, this.selection(), dx, dy);
    this.emitSelection();
  }

  private adjust(handle: DragHandle, start: CropInset, dx: number, dy: number): void {
    const { width, height } = this.elementRef.nativeElement.getBoundingClientRect();
    const next = { ...start };
    const clamp = (value: number, max: number) => Math.max(0, Math.min(max, value));
    if (handle === 'move') {
      const horizontal = start.left + start.right;
      const vertical = start.top + start.bottom;
      next.left = clamp(start.left + dx, horizontal);
      next.top = clamp(start.top + dy, vertical);
      next.right = horizontal - next.left;
      next.bottom = vertical - next.top;
    } else if (this.isCircle()) {
      // Clamp the diameter once, keeping the opposite corner fixed on both axes.
      const left = handle.includes('left');
      const top = handle.includes('top');
      const availableX = width - (left ? start.right : start.left);
      const availableY = height - (top ? start.bottom : start.top);
      const delta = Math.abs(dx) >= Math.abs(dy) ? (left ? -dx : dx) : (top ? -dy : dy);
      const desired = width - start.left - start.right + delta;
      const diameter = Math.min(availableX, availableY, Math.max(this.minWidth(), this.minHeight(), desired));
      next[left ? 'left' : 'right'] = availableX - diameter;
      next[top ? 'top' : 'bottom'] = availableY - diameter;
    } else {
      const maxX = width - this.minWidth();
      const maxY = height - this.minHeight();
      if (handle.includes('left')) next.left = clamp(start.left + dx, maxX - start.right);
      if (handle.includes('right')) next.right = clamp(start.right - dx, maxX - start.left);
      if (handle.includes('top')) next.top = clamp(start.top + dy, maxY - start.bottom);
      if (handle.includes('bottom')) next.bottom = clamp(start.bottom - dy, maxY - start.top);
    }
    this.selection.set(next);
  }
}
