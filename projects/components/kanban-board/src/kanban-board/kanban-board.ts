import {
  Component,
  contentChild, DestroyRef,
  ElementRef,
  inject,
  input, OnInit,
  output,
  Renderer2,
  signal,
  viewChild,
  ChangeDetectionStrategy
} from '@angular/core';
import {
  CdkDrag,
  CdkDragDrop, CdkDragEnd, CdkDragStart,
  CdkDropList,
  CdkDropListGroup,
  moveItemInArray,
  transferArrayItem
} from '@angular/cdk/drag-drop';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { Icon } from '@ngstarter-ui/components/icon';
import { NavigationActionDirective, Ripple } from '@ngstarter-ui/components/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Menu, MenuItem, MenuTrigger } from '@ngstarter-ui/components/menu';
import { LayoutContent, Layout, LayoutHeader } from '@ngstarter-ui/components/layout';
import { KanbanColumn, KanbanItem, KanbanItemSortedEvent, KanbanItemTransferredEvent } from '../types';
import { KanbanItemDefDirective } from '../kanban-item-def.directive';
import { fromEvent } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Button } from '@ngstarter-ui/components/button';

@Component({
  selector: 'ngs-kanban-board',
  exportAs: 'ngsKanbanBoard',
  imports: [
    CdkDrag,
    CdkDropList,
    CdkDropListGroup,
    CdkScrollable,
    Icon,

    NavigationActionDirective,
    Ripple,
    LayoutContent,
    Layout,
    LayoutHeader,
    NgTemplateOutlet,
    FormsModule,
    Menu,
    MenuItem,
    MenuTrigger,
    Button
  ],
  templateUrl: './kanban-board.html',
  styleUrl: './kanban-board.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {
    'class': 'ngs-kanban-board',
    '[class.is-dragging-active]': 'isDraggingActive'
  }
})
export class KanbanBoard<T extends KanbanColumn<K>, K extends KanbanItem> implements OnInit {
  protected _itemTplDef = contentChild.required(KanbanItemDefDirective);
  private _headerContainer = viewChild.required('headerContainer', { read: ElementRef });
  private _scrollContainer = viewChild.required('scrollContainer', { read: ElementRef });
  private _renderer = inject(Renderer2);
  private _destroyRef = inject(DestroyRef);

  columns = input<T[]>([]);
  colors = input<string[]>([]);
  readonly emptyText = input('Drop here');

  protected _hasVerticalScroll = signal(false);

  readonly columnEdit = output<T>();
  readonly columnDelete = output<{ column: T, index: number }>();
  readonly itemAdd = output<void>();
  readonly columnItemAdd = output<T>();
  readonly itemClick = output<K>();
  readonly itemDropped = output<CdkDragDrop<K[]>>();
  readonly itemSorted = output<KanbanItemSortedEvent>();
  readonly itemTransferred = output<KanbanItemTransferredEvent<K>>();

  protected isDraggingActive = false;

  ngOnInit() {
    fromEvent(this._scrollContainer().nativeElement, 'scroll')
      .pipe(
        takeUntilDestroyed(this._destroyRef)
      )
      .subscribe((event: any) => {
        this.onScroll(event);
      });
  }

  onDropped(event: CdkDragDrop<K[]>) {
    if (!event.isPointerOverContainer) return;

    this.itemDropped.emit(event);

    if (event.previousContainer === event.container) {
      this.itemSorted.emit({
        previousIndex: event.previousIndex,
        currentIndex: event.currentIndex
      });
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      this.itemTransferred.emit({
        previousContainerData: event.previousContainer.data,
        currentContainerData: event.container.data,
        previousIndex: event.previousIndex,
        currentIndex: event.currentIndex
      });
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );
    }
  }

  onScroll(event: Event) {
    const target = event.target as HTMLElement;
    const headerContainerElement = this._headerContainer().nativeElement as HTMLElement;
    this._renderer.setStyle(headerContainerElement, 'transform', `translate(${-target.scrollLeft}px, 0)`);
    this._hasVerticalScroll.set(target.scrollTop > 0);
  }

  onDragStarted(event: CdkDragStart, element: HTMLElement) {
    this.isDraggingActive = true;
  }

  onDragEnded(event: CdkDragEnd) {
    this.isDraggingActive = false;
  }
}
