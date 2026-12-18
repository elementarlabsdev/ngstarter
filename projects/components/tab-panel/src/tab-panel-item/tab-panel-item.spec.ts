import { Component } from '@angular/core';
import { TabPanelAside } from '../tab-panel-aside/tab-panel-aside';
import { TestBed } from '@angular/core/testing';
import { TabPanel } from '../tab-panel/tab-panel';
import { TabPanelContent } from '../tab-panel-content/tab-panel-content';
import { TabPanelCustomItem } from '../tab-panel-custom-item/tab-panel-custom-item';
import { TabPanelNav } from '../tab-panel-nav/tab-panel-nav';
import { TabPanelItem } from './tab-panel-item';

@Component({
  selector: 'test-tab-panel-selection',
  imports: [TabPanel, TabPanelContent, TabPanelNav, TabPanelItem, TabPanelCustomItem],
  template: `
    <ngs-tab-panel [activeItemId]="1">
      <ngs-tab-panel-content>
        <ngs-tab-panel-nav>
          <ngs-tab-panel-item>Projects</ngs-tab-panel-item>
          <ngs-tab-panel-item>Team</ngs-tab-panel-item>
          <ngs-tab-panel-custom-item [for]="0">Projects shortcut</ngs-tab-panel-custom-item>
        </ngs-tab-panel-nav>
      </ngs-tab-panel-content>
    </ngs-tab-panel>
  `,
})
class TabPanelSelectionHost {}

describe('TabPanel selection', () => {
  for (const action of ['click', 'Enter', ' ', 'custom']) {
    it('selects the first tab with id zero via ' + action, async () => {
      const fixture = TestBed.createComponent(TabPanelSelectionHost);
      fixture.autoDetectChanges();
      await fixture.whenStable();
      const host: HTMLElement = fixture.nativeElement;
      const [first, second] = host.querySelectorAll<HTMLElement>('ngs-tab-panel-item');
      expect(second.classList.contains('is-active')).toBe(true);
      if (action === 'custom') host.querySelector<HTMLElement>('ngs-tab-panel-custom-item')!.click();
      else if (action === 'click') first.click();
      else first.dispatchEvent(new KeyboardEvent('keydown', { key: action, bubbles: true }));
      await fixture.whenStable();
      expect(first.classList.contains('is-active')).toBe(true);
      expect(first.getAttribute('aria-pressed')).toBe('true');
      expect(second.getAttribute('aria-pressed')).toBe('false');
    });
  }
});

@Component({
  imports: [TabPanel, TabPanelContent, TabPanelNav, TabPanelItem, TabPanelCustomItem, TabPanelAside],
  template: `
    <ngs-tab-panel activeItemId="home">
      <ngs-tab-panel-content>
        <ngs-tab-panel-nav>
          <ngs-tab-panel-item for="home">Home</ngs-tab-panel-item>
          <ngs-tab-panel-item for="edit" disabled>Edit</ngs-tab-panel-item>
          <ngs-tab-panel-custom-item for="project">Project</ngs-tab-panel-custom-item>
        </ngs-tab-panel-nav>
      </ngs-tab-panel-content>
      <ngs-tab-panel-aside>Project workspace</ngs-tab-panel-aside>
    </ngs-tab-panel>
  `,
})
class TabPanelLayoutHost {}

describe('TabPanel workspace', () => {
  it('gives the content the entire width on narrow screens and restores side navigation on resize', () => {
    const fixture = TestBed.createComponent(TabPanelLayoutHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const panel = host.querySelector<HTMLElement>('ngs-tab-panel')!;
    const aside = host.querySelector<HTMLElement>('ngs-tab-panel-aside')!;
    const nav = host.querySelector<HTMLElement>('ngs-tab-panel-nav')!;
    panel.style.height = '400px';
    panel.style.width = '182px';
    expect(aside.offsetWidth).toBe(182);
    expect(aside.getBoundingClientRect().top).toBeGreaterThanOrEqual(nav.getBoundingClientRect().bottom);
    panel.style.width = '400px';
    expect(aside.getBoundingClientRect().left).toBeGreaterThanOrEqual(nav.getBoundingClientRect().right);
    expect(aside.getBoundingClientRect().top).toBe(nav.getBoundingClientRect().top);
  });

  it('skips locked items and selects custom items from the keyboard', () => {
    const fixture = TestBed.createComponent(TabPanelLayoutHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const [home, edit] = host.querySelectorAll<HTMLElement>('ngs-tab-panel-item');
    const custom = host.querySelector<HTMLElement>('ngs-tab-panel-custom-item')!;
    expect(edit.tabIndex).toBe(-1);
    edit.click();
    fixture.detectChanges();
    expect(home.getAttribute('aria-pressed')).toBe('true');
    custom.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    fixture.detectChanges();
    expect(custom.getAttribute('aria-pressed')).toBe('true');
    expect(home.getAttribute('aria-pressed')).toBe('false');
  });
});
