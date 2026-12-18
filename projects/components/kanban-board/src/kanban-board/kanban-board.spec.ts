import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { Component } from '@angular/core';
import { KanbanItemDefDirective } from '../kanban-item-def.directive';
import { TestBed } from '@angular/core/testing';
import { KanbanBoard } from './kanban-board';
import { KanbanItem } from '../types';

describe('KanbanBoard drop', () => {
  it('discards a drop outside the active column', () => {
    const fixture = TestBed.createComponent(KanbanBoard);
    const board = fixture.componentInstance;
    const dropped = vi.fn();
    const transferred = vi.fn();
    board.itemDropped.subscribe(dropped);
    board.itemTransferred.subscribe(transferred);
    const item: KanbanItem = { name: 'Task', position: 0 };
    const source = [item];
    const destination: KanbanItem[] = [];

    board.onDropped({
      previousContainer: { data: source },
      container: { data: destination },
      previousIndex: 0,
      currentIndex: 0,
      isPointerOverContainer: false,
    } as CdkDragDrop<KanbanItem[]>);

    expect(source).toEqual([item]);
    expect(destination).toEqual([]);
    expect(dropped).not.toHaveBeenCalled();
    expect(transferred).not.toHaveBeenCalled();
  });
});

@Component({
  imports: [KanbanBoard, KanbanItemDefDirective],
  template: `
    <ngs-kanban-board [columns]="columns" (itemClick)="clicked.push($event.name)">
      <ng-template ngsKanbanItemDef let-task>{{ task.name }}</ng-template>
    </ngs-kanban-board>
  `,
})
class BoardHost {
  readonly columns = [
    { id: 1, color: '', name: 'Open', items: [{ name: 'Review', position: 0 }] },
    { id: 2, color: '', name: 'Done', items: [] },
  ];
  readonly clicked: string[] = [];
}

describe('Kanban board presentation', () => {
  it('keeps the header aligned on horizontal scroll in both directions', () => {
    const fixture = TestBed.createComponent(BoardHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const scroller = host.querySelector<HTMLElement>('.scroll-container')!;
    const headers = host.querySelector<HTMLElement>('.header-container')!;
    for (const scrollLeft of [-110, 110, 0]) {
      Object.defineProperty(scroller, 'scrollLeft', { value: scrollLeft, configurable: true });
      scroller.dispatchEvent(new Event('scroll'));
      expect(new DOMMatrix(headers.style.transform).m41).toBe(-scrollLeft || 0);
    }
  });

  it('provides a drop target for the empty column and activates a focused card once', () => {
    const fixture = TestBed.createComponent(BoardHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('.empty-column')?.textContent).toContain('Drop here');
    const card = host.querySelector<HTMLElement>('.kanban-item')!;
    expect(card.tabIndex).toBe(0);
    card.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    card.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true }));
    expect(fixture.componentInstance.clicked).toEqual(['Review']);
  });
});
