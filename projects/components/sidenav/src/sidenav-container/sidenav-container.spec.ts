import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Sidenav, SidenavMode, SidenavPosition } from '../sidenav/sidenav';
import { SidenavContent } from '../sidenav-content/sidenav-content';
import { SidenavContainer } from './sidenav-container';

@Component({
  imports: [SidenavContainer, Sidenav, SidenavContent],
  template: `
    <ngs-sidenav-container [autoFocus]="false" [fixedWidth]="200">
      <ngs-sidenav [position]="position()" [mode]="mode()" [opened]="opened()" [adaptive]="false">
        <button>Focus</button>
      </ngs-sidenav>
      <ngs-sidenav-content>Workspace</ngs-sidenav-content>
    </ngs-sidenav-container>
  `,
})
class SidenavHost {
  readonly mode = signal<SidenavMode>('over');
  readonly position = signal<SidenavPosition>('start');
  readonly opened = signal(true);
}

describe('Sidenav layout', () => {
  it('reserves space only for visible side and push panels, including when the width is fixed', () => {
    const fixture = TestBed.createComponent(SidenavHost);
    const component = fixture.componentInstance;
    const host: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    const content = host.querySelector<HTMLElement>('ngs-sidenav-content')!;
    const panel = host.querySelector<HTMLElement>('ngs-sidenav')!;
    for (const position of ['start', 'end'] as const) {
      component.position.set(position);
      for (const mode of ['side', 'push', 'over'] as const) {
        component.mode.set(mode);
        component.opened.set(true);
        fixture.detectChanges();
        expect(content.style.marginLeft).toBe(mode !== 'over' && position === 'start' ? '200px' : '0px');
        expect(content.style.marginRight).toBe(mode !== 'over' && position === 'end' ? '200px' : '0px');
        expect(panel.inert).toBe(false);
        component.opened.set(false);
        fixture.detectChanges();
        expect(content.style.marginLeft).toBe('0px');
        expect(content.style.marginRight).toBe('0px');
        expect(panel.inert).toBe(true);
      }
    }
  });
});
