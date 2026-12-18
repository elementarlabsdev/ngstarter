import { defaultInks, signatureColors } from '../signature-colors';
import {
  Component,
  ElementRef,
  signal,
  viewChild,
  afterNextRender,
  effect,
  input,
  output,
  ChangeDetectionStrategy,
  OnDestroy,
  inject,
  PLATFORM_ID, model,
  DOCUMENT
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { fromEvent, Subscription, merge, Subject } from 'rxjs';
import { switchMap, takeUntil, map, filter, tap } from 'rxjs/operators';
import { Point } from '../lazy-point';
import { LazyBrush, LazyBrushOptions } from '../lazy-brush';
import { ColorSwitcher } from '@ngstarter-ui/components/color-switcher';
import { Icon } from '@ngstarter-ui/components/icon';
import { Button } from '@ngstarter-ui/components/button';

@Component({
  selector: 'ngs-signature-pad',
  exportAs: 'ngsSignaturePad',
  standalone: true,
  imports: [
    ColorSwitcher,
    Icon,
    Button
  ],
  templateUrl: './signature-pad.html',
  styleUrl: './signature-pad.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs-signature-pad',
    '(document:keydown.escape)': 'handleEscapeKey($event)',
  }
})
export class SignaturePad implements OnDestroy {
  private readonly fixedCanvasHeight = 250;

  penColor = model<string>('#000');
  lineWidth = input<number>(4);
  backgroundColor = input<string>('transparent');
  lazyRadius = input<number>(3);
  lazyFriction = input<number>(0.1);
  lazyEnabled = input<boolean>(true);
  colors = input<string[]>(defaultInks);
  protected readonly availableColors = signatureColors(this.colors);

  signatureSaved = output<string>();
  signatureCleared = output<void>();

  mainCanvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('signatureCanvas');

  private canvasWidth = signal<number>(400);
  private canvasHeight = signal<number>(this.fixedCanvasHeight);

  private mainContext = signal<CanvasRenderingContext2D | null>(null);
  private memoryCanvasElement: HTMLCanvasElement | null = null;
  private memoryContext = signal<CanvasRenderingContext2D | null>(null);
  private lazyBrushInstance!: LazyBrush;
  private isDrawing = signal(false);
  private currentStrokePoints = signal<Point[]>([]);

  private resizeObserver!: ResizeObserver;
  private platformId = inject(PLATFORM_ID);
  private document = inject(DOCUMENT);

  private subscriptions: Subscription[] = [];
  private pointerDown$ = new Subject<Point>();

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      afterNextRender(() => {
        this.initializeLazyBrush();
        this.initializeCanvasesAndContexts();
        this.setupResizeObserver();
        this.setupPointerEvents();
      });
    }

    effect(() => {
      const ctx = this.mainContext();
      if (!ctx || !this.memoryContext()) return;

      const width = Math.round(this.canvasWidth());
      const height = this.canvasHeight();
      if (ctx.canvas.width !== width || ctx.canvas.height !== height) {
        ctx.canvas.width = width;
        ctx.canvas.height = height;
        this.isDrawing.set(false);
        this.currentStrokePoints.set([]);
      }
      this.restoreDrawing(ctx);
    });

    effect(() => {
      if (this.lazyBrushInstance) {
        this.lazyBrushInstance.setRadius(this.lazyRadius());
        this.lazyBrushInstance.setFriction(this.lazyFriction());
        this.lazyEnabled() ? this.lazyBrushInstance.enable() : this.lazyBrushInstance.disable();
      }
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    this.resizeObserver?.disconnect();
  }

  private setupPointerEvents(): void {
    const canvasEl = this.mainCanvasRef().nativeElement;

    const pointerDownEvents$ = merge(
      fromEvent<MouseEvent>(canvasEl, 'mousedown'),
      fromEvent<TouchEvent>(canvasEl, 'touchstart').pipe(
        tap(event => { if (event.cancelable) event.preventDefault(); })
      )
    ).pipe(
      filter(() => !!this.mainContext() && !!this.lazyBrushInstance),
      map(event => this.getCoordinates(event)),
      filter((coords): coords is Point => coords !== null)
    );

    const pointerMoveEvents$ = merge(
      fromEvent<MouseEvent>(this.document, 'mousemove'),
      fromEvent<TouchEvent>(this.document, 'touchmove').pipe(
        tap(event => { if (event.cancelable) event.preventDefault(); })
      )
    ).pipe(
      map(event => this.getCoordinates(event)),
      filter((coords): coords is Point => coords !== null)
    );

    const pointerUpEvents$ = merge(
      fromEvent<MouseEvent>(this.document, 'mouseup'),
      fromEvent<TouchEvent>(this.document, 'touchend'),
      fromEvent<TouchEvent>(this.document, 'touchcancel')
    );

    const drawingStream$ = pointerDownEvents$.pipe(
      tap(coords => this.handlePointerDownLogic(coords)),
      switchMap(() =>
        pointerMoveEvents$.pipe(
          takeUntil(pointerUpEvents$.pipe(
            tap(event => this.handlePointerUpLogic(event))
          ))
        )
      )
    );

    this.subscriptions.push(
      drawingStream$.subscribe(coords => {
        this.handlePointerMoveLogic(coords);
      })
    );
  }


  private setupResizeObserver(): void {
    const canvasEl = this.mainCanvasRef().nativeElement;
    this.resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        const contentBoxSize = Array.isArray(entry.contentBoxSize) ? entry.contentBoxSize[0] : entry.contentBoxSize;
        const newWidth = contentBoxSize ? contentBoxSize.inlineSize : entry.contentRect.width;
        const newHeight = this.fixedCanvasHeight;
        if (newWidth > 0 && newHeight > 0 && (this.canvasWidth() !== newWidth || this.canvasHeight() !== newHeight)) {
          this.canvasWidth.set(newWidth);
          this.canvasHeight.set(newHeight);
        }
      }
    });
    this.resizeObserver.observe(canvasEl);
  }

  private initializeLazyBrush(): void {
    const options: LazyBrushOptions = {
      radius: this.lazyRadius(),
      enabled: this.lazyEnabled(),
      initialPoint: { x: 0, y: 0 },
      friction: this.lazyFriction()
    };
    this.lazyBrushInstance = new LazyBrush(options);
  }

  private initializeCanvasesAndContexts(): void {
    const mainCanvasEl = this.mainCanvasRef().nativeElement;
    const mainCtx = mainCanvasEl.getContext('2d');
    if (!mainCtx) { console.error('Failed to get 2D context for main canvas'); return; }
    this.mainContext.set(mainCtx);
    this.memoryCanvasElement = document.createElement('canvas');
    const memCtx = this.memoryCanvasElement.getContext('2d');
    if (!memCtx) { console.error('Failed to get 2D context for memory canvas'); return; }
    this.memoryContext.set(memCtx);
  }

  // Keep the last committed drawing at its original resolution across layout changes.
  private restoreDrawing(ctx: CanvasRenderingContext2D): void {
    const { width, height } = ctx.canvas;
    const drawing = this.memoryCanvasElement;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = this.backgroundColor();
    ctx.fillRect(0, 0, width, height);
    if (!drawing || !drawing.width || !drawing.height) return;

    const scale = Math.min(1, width / drawing.width, height / drawing.height);
    const w = drawing.width * scale;
    const h = drawing.height * scale;
    ctx.drawImage(drawing, (width - w) / 2, (height - h) / 2, w, h);
  }

  private handlePointerDownLogic(coords: Point): void {
    this.isDrawing.set(true);
    this.lazyBrushInstance.update(coords, { both: true });
    this.currentStrokePoints.set([this.lazyBrushInstance.getBrushCoordinates()]);
  }

  private handlePointerMoveLogic(coords: Point): void {
    const mainCtx = this.mainContext();
    const memCanvas = this.memoryCanvasElement;
    if (!mainCtx || !memCanvas || !this.lazyBrushInstance) return;

    this.lazyBrushInstance.update(coords);
    if (this.lazyBrushInstance.brushHasMoved()) {
      this.currentStrokePoints.update(points => [...points, this.lazyBrushInstance.getBrushCoordinates()]);
      this.restoreDrawing(mainCtx);
      this.drawSmoothStroke(mainCtx, this.currentStrokePoints());
    }
  }

  private handlePointerUpLogic(event?: MouseEvent | TouchEvent): void {
    if (!this.isDrawing()) return;

    const mainCtx = this.mainContext();
    const memCtx = this.memoryContext();
    const mainCanvasEl = this.mainCanvasRef().nativeElement;

    if (!mainCtx || !memCtx || !this.memoryCanvasElement || !this.lazyBrushInstance) {
      this.isDrawing.set(false);
      this.currentStrokePoints.set([]);
      return;
    }

    const coords = event ? this.getCoordinates(event) : this.lazyBrushInstance.getPointerCoordinates();

    if (coords) {
      this.lazyBrushInstance.update(coords);
      if (this.lazyBrushInstance.brushHasMoved()) {
        this.currentStrokePoints.update(points => [...points, this.lazyBrushInstance.getBrushCoordinates()]);
      }
    }

    if (this.currentStrokePoints().length > 0) {
      this.restoreDrawing(mainCtx);
      this.drawSmoothStroke(mainCtx, this.currentStrokePoints());
    }

    this.memoryCanvasElement.width = mainCanvasEl.width;
    this.memoryCanvasElement.height = mainCanvasEl.height;
    memCtx.drawImage(mainCanvasEl, 0, 0);
    this.isDrawing.set(false);
    this.currentStrokePoints.set([]);
    this.save();
  }

  private drawSmoothStroke(ctx: CanvasRenderingContext2D, points: Point[]): void {
    if (points.length === 0) return;
    ctx.strokeStyle = this.penColor();
    ctx.lineWidth = this.lineWidth();
    ctx.fillStyle = this.penColor();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (points.length < 3) {
      const p1 = points[0];
      ctx.beginPath();
      if (points.length === 1) {
        const radius = this.lineWidth() / 2;
        ctx.arc(p1.x, p1.y, Math.max(0.5, radius), 0, Math.PI * 2, true);
        ctx.fill();
      } else {
        const p2 = points[1];
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
      ctx.closePath();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    let i;
    for (i = 1; i < points.length - 2; i++) {
      const c = (points[i].x + points[i + 1].x) / 2;
      const d = (points[i].y + points[i + 1].y) / 2;
      ctx.quadraticCurveTo(points[i].x, points[i].y, c, d);
    }
    ctx.quadraticCurveTo(points[i].x, points[i].y, points[i + 1].x, points[i + 1].y);
    ctx.stroke();
    ctx.closePath();
  }

  private getCoordinates(event: MouseEvent | TouchEvent | Event): Point | null {
    const canvas = this.mainCanvasRef()?.nativeElement;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if (event instanceof MouseEvent) {
      clientX = event.clientX;
      clientY = event.clientY;
    } else if (event instanceof TouchEvent) {
      const touch = event.touches.length > 0 ? event.touches[0] :
        (event.changedTouches.length > 0 ? event.changedTouches[0] : null);
      if (touch) {
        clientX = touch.clientX;
        clientY = touch.clientY;
      } else { return null; }
    } else {
      return null;
    }
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  clear(): void {
    const mainCtx = this.mainContext();
    const memCtx = this.memoryContext();
    if (mainCtx) {
      mainCtx.clearRect(0, 0, this.canvasWidth(), this.canvasHeight());
      mainCtx.fillStyle = this.backgroundColor();
      mainCtx.fillRect(0, 0, this.canvasWidth(), this.canvasHeight());
    }
    if (memCtx) {
      memCtx.clearRect(0, 0, memCtx.canvas.width, memCtx.canvas.height);
    }
    this.currentStrokePoints.set([]);
    if (this.lazyBrushInstance) {
      const currentPointer = this.lazyBrushInstance.getPointerCoordinates();
      this.lazyBrushInstance.update(currentPointer, {both: true});
    }
    this.signatureCleared.emit();
  }

  save(): void {
    const memCanvas = this.memoryCanvasElement;
    if (!memCanvas) {
      console.warn('Memory canvas not available for saving.'); return;
    }
    if (this.isCanvasEffectivelyBlank(memCanvas)) {
      console.warn('Canvas is effectively empty or contains only background. Nothing to save.'); return;
    }
    const dataUrl = memCanvas.toDataURL('image/png');
    this.signatureSaved.emit(dataUrl);
  }

  onColorChange(color: string) {
    this.penColor.set(color);
  }

  private isCanvasEffectivelyBlank(canvas: HTMLCanvasElement): boolean {
    if (!canvas) return true;
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) return true;
    tempCtx.fillStyle = this.backgroundColor();
    tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
    return canvas.toDataURL() === tempCanvas.toDataURL();
  }

  handleEscapeKey(event: Event): void {
    this.clear();
  }
}
