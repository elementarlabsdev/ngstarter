import { TestBed } from '@angular/core/testing';
import { Event, NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { afterEach, vi } from 'vitest';
import { PageLoadingBar } from './page-loading-bar';

describe('PageLoadingBar', () => {
  afterEach(() => { vi.useRealTimers(); });

  it('keeps long transitions visible, completes and clears without hiding a newer transition', () => {
    vi.useFakeTimers();
    const events = new Subject<Event>();
    TestBed.configureTestingModule({ providers: [{ provide: Router, useValue: { events } }] });
    const fixture = TestBed.createComponent(PageLoadingBar);
    const bar = () => {
      fixture.detectChanges();
      return fixture.nativeElement.querySelector('[role="progressbar"]') as HTMLElement | null;
    };
    expect(bar()).toBeNull();
    events.next(new NavigationStart(1, '/first'));
    vi.advanceTimersByTime(3000);
    expect(bar()?.getAttribute('aria-valuenow')).toBe('90');
    events.next(new NavigationEnd(1, '/first', '/first'));
    expect(bar()?.getAttribute('aria-valuenow')).toBe('100');
    fixture.componentRef.setInput('mode', 'query');
    events.next(new NavigationStart(2, '/next'));
    vi.advanceTimersByTime(500);
    expect(bar()?.getAttribute('mode')).toBe('query');
    events.next(new NavigationCancel(2, '/next', 'cancelled'));
    expect(bar()).toBeNull();
    events.next(new NavigationStart(3, '/retry'));
    events.next(new NavigationError(3, '/retry', new Error('failed')));
    expect(bar()).toBeNull();
    events.next(new NavigationStart(4, '/final'));
    events.next(new NavigationEnd(4, '/final', '/final'));
    expect(bar()?.getAttribute('mode')).toBe('determinate');
    vi.advanceTimersByTime(250);
    expect(bar()).toBeNull();
  });
});
