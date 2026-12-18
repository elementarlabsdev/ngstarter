import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Calendar, CalendarEvent } from './calendar';

@Component({
  imports: [Calendar],
  template: `
    <ngs-calendar
      [startAt]="startAt"
      [selected]="selected()"
      [events]="events"
      [showTodayButton]="false"
      (selectedChange)="selected.set($event)"
    />
  `,
})
class CalendarHost {
  startAt = new Date(2026, 4, 1);
  selected = signal<Date | null>(new Date(2026, 4, 11));
  events: readonly CalendarEvent[] = [
    { id: 'planning', date: new Date(2026, 4, 16), title: 'Planning', color: 'blue' },
  ];
}

describe('Calendar', () => {
  let component: Calendar;
  let fixture: ComponentFixture<Calendar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Calendar],
    }).compileComponents();

    fixture = TestBed.createComponent(Calendar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('fits the actual weeks of the month in compact mode', () => {
    fixture.componentRef.setInput('firstDayOfWeek', 1);
    fixture.componentRef.setInput('compact', true);
    for (const [month, days] of [[1, 28], [11, 35], [4, 42]]) {
      fixture.componentRef.setInput('startAt', new Date(2021, month, 1));
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('[role=gridcell]').length).toBe(days);
    }
  });

  it('moves keyboard focus without selecting and respects the date limits', async () => {
    fixture.componentRef.setInput('selected', '2026-01-31');
    fixture.componentRef.setInput('minDate', '2026-01-31');
    fixture.componentRef.setInput('maxDate', '2026-02-28');
    fixture.componentRef.setInput('showAdjacentDays', false);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const stop = () => host.querySelectorAll<HTMLButtonElement>('[role="gridcell"][tabindex="0"]');
    const press = async (key: string) => {
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      fixture.detectChanges();
      await fixture.whenStable();
    };
    expect(stop()).toHaveLength(1);
    const previous = host.querySelector<HTMLButtonElement>('.ngs-calendar-previous-button')!;
    const next = host.querySelector<HTMLButtonElement>('.ngs-calendar-next-button')!;
    expect(previous.disabled).toBe(true);
    expect(next.disabled).toBe(false);
    stop()[0].focus();
    await press('ArrowLeft');
    expect(stop()[0].dataset['date']).toBe('2026-01-31');
    await press('ArrowRight');
    expect(stop()).toHaveLength(1);
    expect(stop()[0].dataset['date']).toBe('2026-02-01');
    expect(document.activeElement).toBe(stop()[0]);
    expect(host.querySelector('[aria-selected="true"]')).toBeNull();
    expect(previous.disabled).toBe(false);
    expect(next.disabled).toBe(true);
    await press('ArrowUp');
    expect(stop()[0].dataset['date']).toBe('2026-02-01');
    await press('PageUp');
    expect(stop()[0].dataset['date']).toBe('2026-02-01');
    await press('ArrowLeft');
    await press('PageDown');
    expect(stop()[0].dataset['date']).toBe('2026-02-28');
    expect(document.activeElement).toBe(stop()[0]);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('Calendar integration', () => {
  let fixture: ComponentFixture<CalendarHost>;
  let component: CalendarHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CalendarHost],
    }).compileComponents();

    fixture = TestBed.createComponent(CalendarHost);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders a six week month grid', () => {
    const host = fixture.nativeElement as HTMLElement;
    const days = host.querySelectorAll('.ngs-calendar-day');

    expect(days.length).toBe(42);
  });

  it('marks the selected date', () => {
    const host = fixture.nativeElement as HTMLElement;
    const selectedDay = host.querySelector('[data-date="2026-05-11"]');

    expect(selectedDay?.classList.contains('ngs-calendar-day-selected')).toBe(true);
  });

  it('updates the selected date when a day is clicked', () => {
    const host = fixture.nativeElement as HTMLElement;
    const day = host.querySelector('[data-date="2026-05-20"]') as HTMLButtonElement;

    day.click();
    fixture.detectChanges();

    expect(component.selected()?.getDate()).toBe(20);
  });

  it('renders event markers', () => {
    const host = fixture.nativeElement as HTMLElement;
    const eventDay = host.querySelector('[data-date="2026-05-16"]');

    expect(eventDay?.querySelector('.ngs-calendar-event-blue')).toBeTruthy();
  });
});
