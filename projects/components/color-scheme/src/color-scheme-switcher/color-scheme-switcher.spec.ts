import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ColorSchemeDarkDirective } from '../color-scheme-dark.directive';
import { ColorSchemeLightDirective } from '../color-scheme-light.directive';
import { ColorSchemeStore } from '../color-scheme.store';
import { ColorScheme } from '../color-scheme.model';
import { ColorSchemeSwitcher } from './color-scheme-switcher';

@Component({
  imports: [ColorSchemeSwitcher, ColorSchemeLightDirective, ColorSchemeDarkDirective],
  template: `
    <ngs-color-scheme-switcher (colorSchemeChanged)="changes.push($event)" />
    <ngs-color-scheme-switcher>
      <span *ngsColorSchemeLight>Sun</span>
      <span *ngsColorSchemeDark>Moon</span>
    </ngs-color-scheme-switcher>
  `,
})
class SwitcherHost {
  readonly changes: ColorScheme[] = [];
}

describe('ColorSchemeSwitcher', () => {
  it('selects all three modes and preserves two-icon toggles', () => {
    const theme = signal<ColorScheme>('auto');
    const resolvedTheme = signal('light');
    const setScheme = (scheme: ColorScheme) => {
      theme.set(scheme);
      resolvedTheme.set(scheme === 'auto' ? 'light' : scheme);
    };
    TestBed.configureTestingModule({ providers: [{ provide: ColorSchemeStore, useValue: { theme, resolvedTheme, setScheme } }] });
    const fixture = TestBed.createComponent(SwitcherHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const buttons = host.querySelectorAll('button');
    expect(buttons.length).toBe(4);
    const [light, auto, dark, toggle] = buttons;
    expect(auto.getAttribute('aria-pressed')).toBe('true');
    for (const button of [light, dark, auto]) {
      button.click();
      fixture.detectChanges();
      expect(button.getAttribute('aria-pressed')).toBe('true');
    }
    expect(fixture.componentInstance.changes).toEqual(['light', 'dark', 'auto']);
    expect(toggle.textContent?.trim()).toBe('Sun');
    toggle.click();
    fixture.detectChanges();
    expect(toggle.textContent?.trim()).toBe('Moon');
    expect(dark.getAttribute('aria-pressed')).toBe('true');
  });
});
