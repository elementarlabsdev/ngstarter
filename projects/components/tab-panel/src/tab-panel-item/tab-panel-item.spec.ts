import { Component } from '@angular/core';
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
