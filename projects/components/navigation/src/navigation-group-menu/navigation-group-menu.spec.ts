import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Navigation } from '../navigation/navigation';
import { NavigationGroup } from '../navigation-group/navigation-group';
import { NavigationGroupToggle } from '../navigation-group-toggle/navigation-group-toggle';
import { NavigationItem } from '../navigation-item/navigation-item';
import { NavigationGroupMenu } from './navigation-group-menu';

@Component({
  imports: [Navigation, NavigationGroup, NavigationGroupToggle, NavigationGroupMenu, NavigationItem],
  template: `
    <ngs-navigation [activeKey]="key()">
      @for (id of [0, 1]; track id) {
        <ngs-navigation-group>
          <ngs-navigation-group-toggle>Group {{ id }}</ngs-navigation-group-toggle>
          <ngs-navigation-group-menu>
            <ngs-navigation-item [key]="id">Item {{ id }}</ngs-navigation-item>
            <ngs-navigation-item [key]="id + 2" disabled>Unavailable</ngs-navigation-item>
          </ngs-navigation-group-menu>
        </ngs-navigation-group>
      }
    </ngs-navigation>
  `,
})
class NavigationGroupHost {
  readonly key = signal<number | null>(null);
}

describe('NavigationGroupMenu', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('keeps unrelated groups closed and follows external selection', async () => {
    const fixture = TestBed.createComponent(NavigationGroupHost);
    fixture.autoDetectChanges();
    const host: HTMLElement = fixture.nativeElement;
    fixture.componentInstance.key.set(0);
    await fixture.whenStable();
    const groups = [...host.querySelectorAll<HTMLElement>('ngs-navigation-group-menu')];
    expect(groups.map(group => group.inert)).toEqual([false, true]);
    fixture.componentInstance.key.set(1);
    await fixture.whenStable();
    expect(groups.map(group => group.inert)).toEqual([true, false]);
    host.querySelectorAll<HTMLElement>('ngs-navigation-group-toggle')[1].click();
    await fixture.whenStable();
    expect(groups.map(group => group.inert)).toEqual([true, true]);
  });

  it('starts collapsed, accepts key zero and skips disabled items', async () => {
    const fixture = TestBed.createComponent(NavigationGroupHost);
    fixture.autoDetectChanges();
    const host: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();
    const toggles = [...host.querySelectorAll<HTMLElement>('ngs-navigation-group-toggle')];
    expect(toggles.map(toggle => toggle.getAttribute('aria-expanded'))).toEqual(['false', 'false']);
    toggles[0].dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    await fixture.whenStable();
    expect(toggles[0].getAttribute('aria-expanded')).toBe('true');
    const [first, disabled] = host.querySelectorAll<HTMLElement>('ngs-navigation-item');
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await fixture.whenStable();
    expect(first.getAttribute('aria-current')).toBe('page');
    expect(disabled.tabIndex).toBe(-1);
    disabled.click();
    await fixture.whenStable();
    expect(first.getAttribute('aria-current')).toBe('page');
    expect(disabled.hasAttribute('aria-current')).toBe(false);
  });
});
