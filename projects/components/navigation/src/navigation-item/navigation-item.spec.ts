import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Navigation } from '../navigation/navigation';
import { NavigationItemIconDirective } from '../navigation-item-icon.directive';
import { NavigationItem } from './navigation-item';

@Component({
  selector: 'test-navigation-item-states',
  imports: [Navigation, NavigationItem, NavigationItemIconDirective],
  template: `
    <ngs-navigation>
      <button ngs-navigation-item key="projects" [forceActive]="force()">Projects</button>
      <button ngs-navigation-item key="team">Team</button>
      <button ngs-navigation-item key="settings">
        <ng-template ngsNavigationItemIcon>⚙</ng-template>
        Settings
      </button>
    </ngs-navigation>
  `,
})
class NavigationItemStates {
  readonly force = signal(false);
}

describe('NavigationItem active indicator', () => {
  it('follows selection and keeps a supplied icon in place', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(NavigationItemStates);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const [projects, team, settings] = host.querySelectorAll('button');
    fixture.componentInstance.force.set(true);
    await fixture.whenStable();
    expect(projects.querySelector('.active-mark')?.getAttribute('aria-hidden')).toBe('true');
    fixture.componentInstance.force.set(false);
    team.click();
    await fixture.whenStable();
    expect(projects.querySelector('.active-mark')).toBeNull();
    expect(team.querySelector('.active-mark')).toBeTruthy();
    settings.click();
    await fixture.whenStable();
    expect(settings.classList.contains('is-active')).toBe(true);
    expect(settings.querySelector('.icon')?.textContent).toContain('⚙');
    expect(host.querySelector('.active-mark')).toBeNull();
  });
});
