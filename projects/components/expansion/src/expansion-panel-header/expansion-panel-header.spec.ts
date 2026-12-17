import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ExpansionPanel } from '../expansion-panel/expansion-panel';
import { ExpansionPanelTitle } from '../expansion-panel-title/expansion-panel-title';
import { ExpansionPanelDescription } from '../expansion-panel-description/expansion-panel-description';
import { ExpansionPanelHeader } from './expansion-panel-header';

@Component({
  imports: [ExpansionPanel, ExpansionPanelTitle, ExpansionPanelDescription, ExpansionPanelHeader],
  template: `
    <ngs-expansion-panel>
      <ngs-expansion-panel-header>
        <ngs-expansion-panel-title>Project details</ngs-expansion-panel-title>
        <ngs-expansion-panel-description>Review the project name and visibility</ngs-expansion-panel-description>
      </ngs-expansion-panel-header>
      Project settings
    </ngs-expansion-panel>
  `,
})
class PanelHost {}

describe('ExpansionPanelHeader', () => {
  it('keeps the description below the title on narrow panels and expands once on Space', () => {
    const fixture = TestBed.createComponent(PanelHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    host.style.display = 'block';
    host.style.width = '220px';
    const header = host.querySelector<HTMLElement>('[role="button"]')!;
    const title = host.querySelector('ngs-expansion-panel-title')!.getBoundingClientRect();
    const description = host.querySelector('ngs-expansion-panel-description')!.getBoundingClientRect();
    expect(description.top).toBeGreaterThanOrEqual(title.bottom);
    expect(description.bottom).toBeLessThanOrEqual(header.getBoundingClientRect().bottom);
    expect(host.querySelectorAll('#' + header.getAttribute('aria-controls'))).toHaveLength(1);
    const space = new KeyboardEvent('keydown', { key: ' ', cancelable: true });
    header.dispatchEvent(space);
    header.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', repeat: true }));
    fixture.detectChanges();
    expect(space.defaultPrevented).toBe(true);
    expect(header.getAttribute('aria-expanded')).toBe('true');
  });
});
