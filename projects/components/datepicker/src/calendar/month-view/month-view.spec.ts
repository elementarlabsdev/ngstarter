import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { DateAdapter } from '../../core/datetime/date-adapter';
import { NativeDateAdapter } from '../../core/datetime/native-date-adapter';
import { MonthView } from './month-view';

describe('Calendar week alignment', () => {
  for (const [start, column, label] of [
    [0, 2, 'Sun'],
    [1, 1, 'Mon'],
    [6, 3, 'Sat'],
  ] as const) {
    it('starts on ' + label + ' and aligns the first day with its heading', () => {
      TestBed.configureTestingModule({
        providers: [{ provide: DateAdapter, useClass: NativeDateAdapter }],
      });
      const adapter = TestBed.inject(DateAdapter);
      adapter.getFirstDayOfWeek = () => start;
      const fixture = TestBed.createComponent(MonthView);
      fixture.componentRef.setInput('activeDate', new Date(2026, 11, 8));
      fixture.detectChanges();
      const view = fixture.componentInstance;
      expect(view.weekdays()[0]).toBe(label);
      expect(view.weekdays()[column]).toBe('Tue');
      expect(view.weeks()[0][column].label).toBe('1');
      expect(view.weeks()[0][column - 1].label).toBe('');
      fixture.componentRef.setInput('showAdjacentDays', true);
      fixture.componentRef.setInput('markedDates', [new Date(2026, 11, 1)]);
      fixture.detectChanges();
      const weeks = view.weeks();
      expect(weeks[0][column - 1]).toMatchObject({ label: '30', date: null });
      expect(weeks[0][column].marked).toBe(true);
      expect(weeks.at(-1)?.find(day => !day.date)?.label).toBe('1');
    });
  }
});
