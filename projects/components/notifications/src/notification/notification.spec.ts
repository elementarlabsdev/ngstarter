import '@angular/compiler';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach } from 'vitest';

import { NotificationAvatarDirective } from '../notification-avatar.directive';
import { NotificationActor } from '../notification-actor/notification-actor';
import { NotificationContent } from '../notification-content/notification-content';
import { NotificationControlsDirective } from '../notification-controls.directive';
import { NotificationMessage } from '../notification-message/notification-message';
import { NotificationPropsDirective } from '../notification-props.directive';
import { NotificationTime } from '../notification-time/notification-time';
import { Notification } from './notification';

@Component({
  imports: [
    Notification,
    NotificationActor,
    NotificationAvatarDirective,
    NotificationContent,
    NotificationControlsDirective,
    NotificationMessage,
    NotificationTime
  ],
  template: `
    <ngs-notification [isUnread]="isUnread()">
      <span ngsNotificationAvatar class="projected-avatar">A</span>
      <ngs-notification-message>
        <a href="/" ngs-notification-actor class="projected-actor">Mila Ray</a>
        mentioned you
      </ngs-notification-message>
      <ngs-notification-content>
        <span class="projected-content">Launch planning</span>
      </ngs-notification-content>
      <ngs-notification-time>
        <span class="projected-time">Just now</span>
      </ngs-notification-time>
      <button ngsNotificationControls class="projected-controls">More</button>
    </ngs-notification>
  `
})
class NotificationHost {
  readonly isUnread = signal(false);
}

@Component({
  imports: [
    NotificationPropsDirective
  ],
  template: `
    <div class="props" ngsNotificationProps [isUnread]="isUnread()"></div>
  `
})
class NotificationPropsHost {
  readonly isUnread = signal(false);
}

describe('Notification', () => {
  let fixture: ComponentFixture<NotificationHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationHost]
    }).compileComponents();

    fixture = TestBed.createComponent(NotificationHost);
    fixture.detectChanges();
  });

  it('renders host class and projected notification slots', () => {
    const notification = fixture.nativeElement.querySelector('ngs-notification') as HTMLElement;

    expect(notification.classList.contains('ngs-notification')).toBe(true);
    expect(notification.classList.contains('is-unread')).toBe(false);
    expect(notification.querySelector('.avatar .projected-avatar')?.textContent?.trim()).toBe('A');
    expect(notification.querySelector('.projected-avatar')?.classList.contains('ngs-notification-avatar')).toBe(true);
    expect(notification.querySelector('.message ngs-notification-message')?.textContent).toContain('mentioned you');
    expect(notification.querySelector('.content .projected-content')?.textContent?.trim()).toBe('Launch planning');
    expect(notification.querySelector('ngs-notification-time .projected-time')?.textContent?.trim()).toBe('Just now');
    expect(notification.classList.contains('has-controls')).toBe(true);
    expect(notification.querySelector('.controls .projected-controls')?.textContent?.trim()).toBe('More');
  });

  it('reflects unread state on the host class', () => {
    fixture.componentInstance.isUnread.set(true);
    fixture.detectChanges();

    const notification = fixture.nativeElement.querySelector('ngs-notification') as HTMLElement;

    expect(notification.classList.contains('is-unread')).toBe(true);
  });

  it('keeps wider actions clear of the message and timestamp at narrow widths', () => {
    const root: HTMLElement = fixture.nativeElement.querySelector('ngs-notification');
    const actions = root.querySelector<HTMLElement>('.projected-controls')!;
    actions.style.width = '96px';
    for (const width of [220, 360, 720]) {
      root.style.width = width + 'px';
      for (const dir of ['ltr', 'rtl']) {
        root.dir = dir;
        const button = actions.getBoundingClientRect();
        const body = root.querySelector('.body')!.getBoundingClientRect();
        expect(button.width).toBeGreaterThan(0);
        expect(button.top >= body.bottom || button.right <= body.left || button.left >= body.right).toBe(true);
        expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth + 1);
      }
    }
  });

  it('marks anchor actors with link styling state', () => {
    const actor = fixture.nativeElement.querySelector('a[ngs-notification-actor]') as HTMLElement;

    expect(actor.classList.contains('ngs-notification-actor')).toBe(true);
    expect(actor.classList.contains('as-link')).toBe(true);
  });
});

describe('NotificationPropsDirective', () => {
  let fixture: ComponentFixture<NotificationPropsHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationPropsHost]
    }).compileComponents();

    fixture = TestBed.createComponent(NotificationPropsHost);
    fixture.detectChanges();
  });

  it('renders props host class and unread state', () => {
    const props = fixture.nativeElement.querySelector('.props') as HTMLElement;

    expect(props.classList.contains('ngs-notification-props')).toBe(true);
    expect(props.classList.contains('is-unread')).toBe(false);

    fixture.componentInstance.isUnread.set(true);
    fixture.detectChanges();

    expect(props.classList.contains('is-unread')).toBe(true);
  });
});
