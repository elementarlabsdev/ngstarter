import {
  AfterViewChecked,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  numberAttribute,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  PLATFORM_ID,
  TemplateRef,
} from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { pointer, scaleBand, scaleLinear, select } from 'd3';
import { OverlayPosition } from '@ngstarter-ui/components/overlay';
import { MchartState } from '../mchart-state/mchart-state';
import { BaseChartTooltip } from '../base-chart.tooltip';

let nextId = 0;

@Component({
  selector: 'ngs-mchart-bar',
  exportAs: 'ngsMchartBar',
  imports: [MchartState],
  templateUrl: './mchart-bar.html',
  styleUrl: './mchart-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.aria-busy]': 'loading() ? "true" : null',
    'class': 'ngs-mchart-bar',
    '(mousemove)': 'onMouseMove($event)',
    '(mouseleave)': 'onMouseLeave()',
    '[class.fill-gradient]': 'fillGradient()',
    '[class.with-tooltip]': '!!tooltip()',
  }
})
export class MchartBar extends BaseChartTooltip implements OnChanges, OnDestroy, AfterViewChecked {
  private readonly _platformId = inject(PLATFORM_ID);
  private readonly _element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly _xScale = scaleBand<number>();
  private readonly _yScale = scaleLinear();
  private _svg?: SVGSVGElement;
  private _resizeObserver?: ResizeObserver;
  private _hoverIndex: number | null = null;
  private _currentTooltipPosition: OverlayPosition = 'after-center';
  readonly gradientId = 'ngs-bar-gradient-' + nextId++;

  data = input<number[]>([]);
  readonly loading = input(false, { transform: booleanAttribute });
  readonly emptyText = input('No data');
  readonly emphasizedIndex = input<number | null>(null);
  labels = input<string[]>([]);
  gap = input(0.2, {
    transform: numberAttribute
  });
  radius = input(0, {
    transform: numberAttribute
  });
  highlight = input(false, {
    transform: booleanAttribute
  });
  responsive = input(false, {
    transform: booleanAttribute
  });
  fillGradient = input(false, {
    transform: booleanAttribute
  });
  xAccessor = input((d: any, i: number) => i);
  yAccessor = input((d: any) => d);
  tooltip = input<TemplateRef<any>>();
  tooltipPosition = input<OverlayPosition>('after-center');

  ngAfterViewChecked(): void {
    if (this._svg || isPlatformServer(this._platformId)) return;
    const { width, height } = this._element.getBoundingClientRect();
    if (!width || !height) return;
    this._svg = this._element.querySelector('svg')!;
    this._render(width, height);
    this._observeSize();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this._svg) return;
    if (changes['responsive']) this._observeSize();
    const { width, height } = this._element.getBoundingClientRect();
    this._render(width, height);
  }

  ngOnDestroy(): void {
    this._resizeObserver?.disconnect();
    this._overlayRef?.dispose();
  }

  getTooltipPosition(): OverlayPosition {
    return this._currentTooltipPosition;
  }

  getTooltipTemplateRef(): TemplateRef<any> | undefined {
    return this.tooltip();
  }

  private _observeSize(): void {
    this._resizeObserver?.disconnect();
    if (!this.responsive()) return;
    this._resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const box = this._svg?.viewBox.baseVal;
      if (width && height && (width !== box?.width || height !== box.height)) this._render(width, height);
    });
    this._resizeObserver.observe(this._element);
  }

  private _render(width: number, height: number): void {
    if (!this._svg) return;
    this.onMouseLeave();
    const svg = select(this._svg).attr('viewBox', `0 0 ${width} ${height}`);
    const values = this.data().map(d => {
      const value = this.yAccessor()(d);
      return Number.isFinite(value) ? value : 0;
    });
    const lower = values.reduce((low, value) => Math.min(low, value), 0);
    const upper = values.reduce((high, value) => Math.max(high, value), 0);
    this._xScale.domain(values.map((_, index) => index))
      .paddingInner(Math.max(0, Math.min(1, this.gap())))
      .range([0, width]);
    this._yScale.domain([lower, upper === lower ? 1 : upper]).range([height, 0]);
    const baseline = this._yScale(0);
    const emphasis = this.emphasizedIndex();

    svg.selectAll<SVGRectElement, number>('rect.highlight')
      .data(this.highlight() ? values : [])
      .join('rect')
      .attr('class', 'highlight')
      .attr('rx', this.radius())
      .attr('x', (_, i) => this._xScale(i)!)
      .attr('width', this._xScale.bandwidth())
      .attr('height', height)
      .lower();

    svg.selectAll<SVGRectElement, number>('rect.bar')
      .data(values)
      .join('rect')
      .attr('class', 'bar')
      .attr('rx', this.radius())
      .attr('x', (_, i) => this._xScale(i)!)
      .attr('width', this._xScale.bandwidth())
      .attr('y', d => Math.min(baseline, this._yScale(d)))
      .attr('height', d => Math.abs(baseline - this._yScale(d)))
      .attr('fill', this.fillGradient() ? `url(#${this.gradientId})` : null)
      .classed('muted', (_, i) => emphasis !== null && emphasis >= 0 && emphasis < values.length && i !== emphasis);
  }

  protected onMouseMove(event: MouseEvent): void {
    const data = this.data();
    if (this.loading() || !this._svg || !this.tooltip() || !data.length) return;
    const [x] = pointer(event, this._svg);
    const index = Math.floor(x / this._xScale.step());
    if (index < 0 || index >= data.length) {
      this.onMouseLeave();
      return;
    }

    if (!this._tooltipOrigin) this._createTooltipOrigin();
    this._currentTooltipPosition = this.tooltipPosition() === 'after-center' && x >= this._svg.viewBox.baseVal.width / 2
      ? 'before-center' : this.tooltipPosition();
    this._setTooltipPositionByEvent(event);
    this._setTooltipVisible();
    if (this._hoverIndex === index && this._overlayRef?.hasAttached()) {
      this._overlayRef.updatePosition();
      return;
    }
    this._hoverIndex = index;
    this._showTooltip({
      label: this.labels()[index] ?? this.xAccessor()(data[index], index),
      value: this.yAccessor()(data[index]),
    });
  }

  protected onMouseLeave(): void {
    if (this._hoverIndex === null) return;
    this._hoverIndex = null;
    this._hideTooltip();
    this._setTooltipInVisible();
  }
}
