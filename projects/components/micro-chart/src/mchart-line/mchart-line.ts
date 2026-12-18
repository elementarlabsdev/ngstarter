import {
  AfterViewChecked,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component, DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  numberAttribute, OnChanges, OnDestroy, SimpleChanges,
  PLATFORM_ID,
  TemplateRef,
} from '@angular/core';
import { isPlatformServer } from '@angular/common';
import {
  Selection,
  curveLinear,
  curveCatmullRom,
  curveBumpX,
  scaleLinear,
  select,
  scalePoint,
  min, max,
  pointer,
  line, area,
  curveStep
} from 'd3';
import { OverlayPosition } from '@ngstarter-ui/components/overlay';
import { fromEvent } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MchartLineCurveType } from '../types';
import { MchartState } from '../mchart-state/mchart-state';
import { BaseChartTooltip } from '../base-chart.tooltip';

let nextId = 0;

@Component({
  selector: 'ngs-mchart-line',
  exportAs: 'ngsMchartLine',
  imports: [MchartState],
  templateUrl: './mchart-line.html',
  styleUrl: './mchart-line.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-busy]': 'loading() ? "true" : null',
    'class': 'ngs-mchart-line',
    '[class.fill-area-gradient]': 'fillAreaGradient()',
  }
})
export class MchartLine extends BaseChartTooltip implements OnChanges, OnDestroy, AfterViewChecked {
  private _initialized = false;
  private _host: any;
  private _svg: any;
  private _dimensions: DOMRect;
  private _hostWidth = 0;
  private _hostHeight = 0;
  private _innerWidth = 0;
  private _innerHeight = 0;
  private _yScale: any;
  private _xScale: any;
  private _curveMap = {
    'linear': curveLinear,
    'catmullRom': curveCatmullRom,
    'curveBumpX': curveBumpX,
    'curveStep': curveStep
  };
  private _resizeObserver: ResizeObserver;
  private _trackingPointer = false;
  private _line: any;
  private _platformId = inject(PLATFORM_ID);
  private _destroyRef = inject(DestroyRef);
  private _elementRef = inject(ElementRef);

  data = input<number[]>([]);
  readonly loading = input(false, { transform: booleanAttribute });
  readonly emptyText = input('No data');
  labels = input<any[]>([]);
  strokeWidth = input(2, {
    transform: numberAttribute
  });
  showArea = input(false, {
    transform: booleanAttribute
  });
  showMarkers = input(false, {
    transform: booleanAttribute
  });
  responsive = input(false, {
    transform: booleanAttribute
  });
  fillAreaGradient = input(false, {
    transform: booleanAttribute
  });
  curve = input<MchartLineCurveType>('linear');
  /** Preserve numeric distances between samples instead of spacing categories evenly. */
  readonly xScale = input<'point' | 'linear'>('point');
  readonly yDomain = input<readonly [number, number] | null>(null);
  xAccessor = input((d: any, i: number) => i);
  yAccessor = input((d: any) => d);
  compact = input(false, {
    transform: booleanAttribute
  });
  markerDotSize = input(5, {
    transform: numberAttribute
  });
  tooltip = input<TemplateRef<unknown>>();
  tooltipPosition = input<OverlayPosition>('after-center');

  private _currentTooltipPosition: OverlayPosition = 'after-center';

  get gradientId(): string {
    return 'areaGradient' + this._gradientId;
  }
  private _gradientId = nextId++;

  constructor() {
    super();
    effect(() => {
      this._currentTooltipPosition = this.tooltipPosition();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this._initialized) return;
    if (changes['responsive']) {
      this._resizeObserver?.disconnect();
      this._setupResizeObserver();
    }
    this._setupData();
  }

  ngAfterViewChecked() {
    if (isPlatformServer(this._platformId)) {
      return;
    }

    if (!this._initialized) {
      const element = this._elementRef.nativeElement as HTMLElement;
      this._dimensions = element.getBoundingClientRect();

      if (this._dimensions.width !== 0 && this._dimensions.height !== 0) {
        this._initialized = true;
        this._render();
        this._setupResizeObserver();
      }
    }
  }

  ngOnDestroy() {
    this._overlayRef?.dispose();
    this._resizeObserver?.disconnect();
  }

  getTooltipPosition(): OverlayPosition {
    return this._currentTooltipPosition;
  }

  getTooltipTemplateRef(): TemplateRef<any> | undefined {
    return this.tooltip();
  }

  private _render(): void {
    this._setupContainers();
    this._setupData();
  }

  private _setupContainers(): void {
    this._hostWidth = this._dimensions.width;
    this._hostHeight = this._dimensions.height;
    this._innerWidth = this._dimensions.width;
    this._innerHeight = this._dimensions.height;
    this._host = select(this._elementRef.nativeElement);
    this._svg = this._host
      .select('svg')
      .attr('viewBox', `0 0 ${this._hostWidth} ${this._hostHeight}`)
    ;
  }

  private _setupData(): void {
    let markerDotSize = this.markerDotSize();

    if (!this.showMarkers()) {
      markerDotSize = this.strokeWidth();
    }

    const xAccessor = this.xAccessor();
    const yAccessor = this.yAccessor();
    const xDomain = this.data().map(xAccessor);
    if (this.xScale() === 'linear' && xDomain.length && xDomain.every(Number.isFinite)) {
      this._xScale = scaleLinear().domain([min(xDomain)!, max(xDomain)!]);
    } else {
      this._xScale = scalePoint<number>().domain(xDomain);
    }
    this._xScale.range([markerDotSize, this._innerWidth - markerDotSize]);

    const values = this.data().map(value => yAccessor(value));
    this._yScale = scaleLinear().domain(this.yDomain() ?? [
      this.compact() ? min(values) ?? 0 : 0,
      max(values) ?? 1,
    ]);
    this._yScale.range([this._innerHeight - markerDotSize, markerDotSize])

    if (this.showArea()) {
      const areaGenerator = area()
        .x((d, i) => this._xScale(xAccessor(d, i)))
        .y1((d) => this._yScale(yAccessor(d)))
        .y0(this._innerHeight - markerDotSize)
        .curve(this._curveMap[this.curve()])
      ;

      this._svg.selectAll('path.area')
        .data([this.data()])
        .join('path')
        .attr('class', 'area')
        .attr('d', areaGenerator)
        .attr('fill', this.fillAreaGradient() ? `url(#${this.gradientId})` : null)
        .lower();
    } else {
      this._svg.selectAll('path.area').remove();
    }

    const lineGenerator = line()
      .x((d, i) => this._xScale(xAccessor(d, i)))
      .y((d) => this._yScale(yAccessor(d)))
    ;

    if (!this._line) {
      // add line
      this._line = this._svg
        .append('path')
        .datum(this.data())
        .attr('d', lineGenerator.curve(this._curveMap[this.curve()]))
        .attr('class', 'line')
        .attr('stroke-width', this.strokeWidth())
      ;
    } else {
      this._line.datum(this.data())
        .attr('stroke-width', this.strokeWidth())
        .attr('d', lineGenerator.curve(this._curveMap[this.curve()]));
    }

    // A one-point path has no segment to draw.
    this._svg.selectAll('circle.single-point')
      .data(values.length === 1 ? values : [])
      .join('circle')
      .attr('class', 'single-point')
      .attr('cx', this._innerWidth / 2)
      .attr('cy', (value: number) => this._yScale(value))
      .attr('r', markerDotSize);

    if (this.tooltip() && !this._tooltipOrigin) this._createTooltipOrigin();
    this._hideTooltip();
    if (this._trackingPointer) {
      this._svg.select('.marker-line').attr('y2', this._innerHeight - markerDotSize).attr('opacity', 0);
      this._svg.select('.marker-dot').attr('r', markerDotSize).attr('opacity', 0);
      return;
    }

    if (this.showMarkers() || this.tooltip()) {
      this._trackingPointer = true;
      const markerLine = this._svg
        .append('line')
        .attr('x1', 0)
        .attr('x2', 0)
        .attr('y1', 0)
        .attr('y2', this._innerHeight - markerDotSize)
        .attr('opacity', 0)
        .attr('class', 'marker-line')
      ;
      const markerDot: Selection<any, any, any, any> = this._svg
        .append('circle')
        .attr('cx', 0)
        .attr('cy', 0)
        .attr('r', markerDotSize)
        .attr('opacity', 0)
        .attr('class', 'marker-dot')
      ;

      let x = 0;
      let y = 0;
      let label: any;
      let value: any;

      fromEvent<MouseEvent>(this._document, 'mousemove')
        .pipe(
          takeUntilDestroyed(this._destroyRef)
        )
        .subscribe((e: MouseEvent) => {
          if (!this.showMarkers() && !this.tooltip()) return;
          const target = e.target as HTMLElement;
          const oldXPosition = +markerDot.attr('cx');
          const pointerCoords = pointer(e, this._svg.node());
          const [posX, posY] = pointerCoords;
          const data = this.data();
          const visible = posX >= 0 && posY >= 0 && posX <= this._hostWidth && posY <= this._hostHeight
            && (this._elementRef.nativeElement.contains(target) || target.closest('.ngs-mchart-tooltip-overlay'));
          if (this.loading() || !visible || !data.length) {
            this._overlayRef?.detach();
            if (this.tooltip()) this._setTooltipInVisible();
            markerLine.attr('opacity', 0);
            markerDot.attr('opacity', 0);
            return;
          }
          if (this.showMarkers()) {
            markerLine.attr('opacity', 1);
            markerDot.attr('opacity', 1);
          }
          const getX = this.xAccessor();
          const first = this._xScale(getX(data[0], 0));
          let index = 0;
          if (this._xScale.step) {
            const nearest = Math.round((posX - first) / this._xScale.step());
            index = Math.max(0, Math.min(nearest, data.length - 1));
          } else {
            let nearest = Math.abs(posX - first);
            for (let i = 1; i < data.length; i++) {
              const distance = Math.abs(posX - this._xScale(getX(data[i], i)));
              if (distance < nearest) {
                index = i;
                nearest = distance;
              }
            }
          }
          const position = getX(data[index], index);
          label = this.labels()[index] ?? position;
          value = this.yAccessor()(data[index]);
          x = this._xScale(position);
          y = this._yScale(value);
          markerLine
            .attr('x1', x)
            .attr('x2', x)
          ;
          markerDot
            .attr('cx', x)
            .attr('cy', y)
          ;

          if (this.tooltip()) {
            if (posX < this._hostWidth / 2) {
              this._currentTooltipPosition = 'after-center';
            } else {
              this._currentTooltipPosition = 'before-center';
            }

            this._setTooltipPositionByEvent(e);

            this._setTooltipVisible();
            if (!this._overlayRef?.hasAttached() || oldXPosition !== x) {
              this._showTooltip({ label, value });
            } else {
              this._overlayRef.updatePositionStrategy(this._getOverlayPositionStrategy());
              this._overlayRef.updatePosition();
            }
          }
        })
      ;
    }
  }

  private _setupResizeObserver(): void {
    if (!this.responsive()) {
      return;
    }

    this._resizeObserver = new ResizeObserver((entries) => {
      if (this._hostWidth !== entries[0].contentRect.width || this._hostHeight !== entries[0].contentRect.height) {
        this._hostWidth = entries[0].contentRect.width;
        this._hostHeight = entries[0].contentRect.height;
        this._innerWidth = entries[0].contentRect.width;
        this._innerHeight = entries[0].contentRect.height;
        this._svg
          .attr("viewBox", `0 0 ${this._hostWidth} ${this._hostHeight}`)
        ;
        this._setupData();
      }
    });
    this._resizeObserver.observe(this._elementRef.nativeElement);
  }
}
