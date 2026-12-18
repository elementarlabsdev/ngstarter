import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { RailNav } from '../rail-nav/rail-nav';
import { RailNavItem } from './rail-nav-item';

@Component({
  imports: [RailNav, RailNavItem],
  template: `
    <ngs-rail-nav [activeKey]="key()">
      <ngs-rail-nav-item [key]="0" (click)="clicks++">Overview</ngs-rail-nav-item>
      <button ngs-rail-nav-item [key]="1" [disabled]="locked()">Files</button>
      <a ngs-rail-nav-item [key]="2" href="#team" [disabled]="locked()" (click)="clicks++">Team</a>
    </ngs-rail-nav>
  `,
})
class RailHost {
  readonly key = signal(1);
  readonly locked = signal(false);
  clicks = 0;
}

describe('RailNavItem', () => {
  it('activates key zero once with the keyboard and follows external selection changes', () => {
    const fixture = TestBed.createComponent(RailHost);
    fixture.detectChanges();
    const [overview, files, team] = fixture.nativeElement.querySelectorAll('.ngs-rail-nav-item');
    expect(files.getAttribute('aria-current')).toBe('page');
    expect(files.getAttribute('role')).toBeNull();
    expect(team.getAttribute('role')).toBeNull();
    expect(overview.tabIndex).toBe(0);
    overview.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    overview.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.clicks).toBe(1);
    expect(overview.getAttribute('aria-current')).toBe('page');
    fixture.componentInstance.key.set(2);
    fixture.detectChanges();
    expect(overview.getAttribute('aria-current')).toBeNull();
    expect(team.getAttribute('aria-current')).toBe('page');
  });

  it('blocks a disabled link and native button until enabled', () => {
    const fixture = TestBed.createComponent(RailHost);
    fixture.componentInstance.key.set(0);
    fixture.componentInstance.locked.set(true);
    fixture.detectChanges();
    const [overview, files, team] = fixture.nativeElement.querySelectorAll('.ngs-rail-nav-item');
    expect(files.disabled).toBe(true);
    files.click();
    expect(team.tabIndex).toBe(-1);
    expect(team.dispatchEvent(new MouseEvent('click', { cancelable: true, bubbles: true }))).toBe(false);
    fixture.detectChanges();
    expect(fixture.componentInstance.clicks).toBe(0);
    expect(overview.classList.contains('is-active')).toBe(true);
    fixture.componentInstance.locked.set(false);
    fixture.detectChanges();
    files.click();
    fixture.detectChanges();
    expect(files.classList.contains('is-active')).toBe(true);
    expect(team.tabIndex).toBe(0);
  });
});
