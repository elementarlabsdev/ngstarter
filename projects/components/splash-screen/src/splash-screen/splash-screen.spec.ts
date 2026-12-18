import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { afterEach, vi } from 'vitest';
import { SplashScreenStore } from '../splash-screen.store';
import { SplashScreen } from './splash-screen';

describe('SplashScreen', () => {
  afterEach(() => { vi.useRealTimers(); });

  it('hides after the first navigation and can be shown again during its fade', () => {
    vi.useFakeTimers();
    const events = new Subject<NavigationEnd>();
    TestBed.configureTestingModule({ providers: [{ provide: Router, useValue: { events, navigated: false } }] });
    const fixture = TestBed.createComponent(SplashScreen);
    const store = TestBed.inject(SplashScreenStore);
    const host: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('animationDuration', 125);
    fixture.componentRef.setInput('hideDelay', 50);
    fixture.detectChanges();
    expect(host.style.getPropertyValue('--ngs-splash-screen-hide-animation-duration')).toBe('125ms');
    expect(host.inert).toBe(false);
    events.next(new NavigationEnd(1, '/', '/'));
    vi.advanceTimersByTime(49);
    expect(store.visible()).toBe(true);
    vi.advanceTimersByTime(1);
    fixture.detectChanges();
    expect(host.inert).toBe(true);
    expect(host.classList.contains('hide')).toBe(true);
    store.show();
    fixture.detectChanges();
    events.next(new NavigationEnd(2, '/other', '/other'));
    vi.advanceTimersByTime(250);
    fixture.detectChanges();
    expect(host.inert).toBe(false);
    expect(host.classList.contains('hide')).toBe(false);
  });
});
