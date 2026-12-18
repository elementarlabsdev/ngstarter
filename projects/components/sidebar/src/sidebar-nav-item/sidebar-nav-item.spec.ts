import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { SidebarNav } from '../sidebar-nav/sidebar-nav';
import { SidebarNavGroup } from '../sidebar-nav-group/sidebar-nav-group';
import { SidebarNavGroupMenu } from '../sidebar-nav-group-menu/sidebar-nav-group-menu';
import { SidebarNavGroupToggle } from '../sidebar-nav-group-toggle/sidebar-nav-group-toggle';
import { SidebarNavItemBadgeDirective } from '../sidebar-nav-item-badge.directive';
import { SidebarNavItem } from './sidebar-nav-item';

@Component({
  imports: [SidebarNav, SidebarNavGroup, SidebarNavGroupMenu, SidebarNavGroupToggle, SidebarNavItem, SidebarNavItemBadgeDirective],
  template: `
    <ngs-sidebar-nav (itemClicked)="selections.push($event)">
      <ngs-sidebar-nav-group>
        <ngs-sidebar-nav-group-toggle [disabled]="locked()">
          Projects <span ngsSidebarNavItemBadge>1</span>
        </ngs-sidebar-nav-group-toggle>
        <ngs-sidebar-nav-group-menu>
          <ngs-sidebar-nav-item [key]="0" [disabled]="locked()">
            Overview
            @if (count()) {
              <span ngsSidebarNavItemBadge>{{ count() }}</span>
            }
          </ngs-sidebar-nav-item>
        </ngs-sidebar-nav-group-menu>
      </ngs-sidebar-nav-group>
    </ngs-sidebar-nav>
  `,
})
class NestedNavigationHost {
  readonly locked = signal(false);
  readonly count = signal(0);
  readonly selections: number[] = [];
}

describe('Sidebar navigation', () => {
  it('projects dynamic counts outside the label and keeps badge clicks on the owning row', () => {
    const fixture = TestBed.createComponent(NestedNavigationHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const groupCount = host.querySelector<HTMLElement>('ngs-sidebar-nav-group-toggle .badge span')!;
    expect(groupCount.textContent).toBe('1');
    groupCount.click();
    fixture.componentInstance.count.set(12);
    fixture.detectChanges();
    const item = host.querySelector<HTMLElement>('ngs-sidebar-nav-item')!;
    expect(item.querySelector('.text')!.textContent!.trim()).toBe('Overview');
    const count = item.querySelector<HTMLElement>('.badge span')!;
    expect(count.textContent).toBe('12');
    count.click();
    expect(fixture.componentInstance.selections).toEqual([0]);
    fixture.componentInstance.count.set(0);
    fixture.detectChanges();
    expect(item.querySelector('.badge:empty')).not.toBeNull();
  });

  it('excludes hidden descendants and allows activation by Space and Enter when expanded', () => {
    const fixture = TestBed.createComponent(NestedNavigationHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const toggle = host.querySelector<HTMLElement>('ngs-sidebar-nav-group-toggle')!;
    const menu = host.querySelector<HTMLElement>('ngs-sidebar-nav-group-menu')!;
    const item = host.querySelector<HTMLElement>('ngs-sidebar-nav-item')!;
    expect(toggle.tabIndex).toBe(0);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(menu.inert).toBe(true);
    item.focus();
    expect(document.activeElement).not.toBe(item);
    toggle.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(menu.inert).toBe(false);
    item.focus();
    expect(document.activeElement).toBe(item);
    item.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(item.getAttribute('aria-current')).toBe('page');
    expect(fixture.componentInstance.selections).toEqual([0]);

    fixture.componentInstance.locked.set(true);
    fixture.detectChanges();
    expect(item.tabIndex).toBe(-1);
    expect(toggle.tabIndex).toBe(-1);
    toggle.click();
    item.click();
    fixture.detectChanges();
    expect(menu.inert).toBe(false);
    expect(fixture.componentInstance.selections).toEqual([0]);
  });
});
