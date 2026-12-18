import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Ripple } from '@ngstarter-ui/components/core';
import { describe, expect, it } from 'vitest';

import { ButtonToggleGroup } from '../button-toggle-group/button-toggle-group';
import { ButtonToggle } from './button-toggle';

@Component({
  imports: [ButtonToggle, ButtonToggleGroup],
  template: `
    <ngs-button-toggle-group [value]="value()" [readonly]="readonly()" [disabled]="disabled()">
      <ngs-button-toggle value="red">Red</ngs-button-toggle>
      <ngs-button-toggle value="green">Green</ngs-button-toggle>
      <ngs-button-toggle value="blue">Blue</ngs-button-toggle>
    </ngs-button-toggle-group>
  `,
})
class ButtonToggleHost {
  readonly legacy = signal(false);
  readonly readonly = signal(false);
  readonly disabled = signal(false);
  readonly value = signal('green');
}

describe('ButtonToggle', () => {
  it('updates the group appearance without losing the selection', () => {
    TestBed.overrideTemplate(ButtonToggleHost, `
      <ngs-button-toggle-group [appearance]="legacy() ? 'legacy' : 'standard'"
                               [hideSelectionIndicator]="legacy()" value="day">
        <ngs-button-toggle value="day">Day</ngs-button-toggle>
        <ngs-button-toggle value="week">Week</ngs-button-toggle>
      </ngs-button-toggle-group>
    `);
    const fixture = TestBed.createComponent(ButtonToggleHost);
    fixture.detectChanges();
    const group = fixture.nativeElement.querySelector('ngs-button-toggle-group') as HTMLElement;
    expect(group.classList.contains('ngs-button-toggle-group-standard')).toBe(true);
    toggleButton(fixture, 'Week').click();
    fixture.detectChanges();
    expect(selectionIndicatorLabels(fixture)).toEqual(['Week']);
    fixture.componentInstance.legacy.set(true);
    fixture.detectChanges();
    expect(group.classList.contains('ngs-button-toggle-group-legacy')).toBe(true);
    expect(group.classList.contains('ngs-button-toggle-group-standard')).toBe(false);
    expect(selectionIndicatorLabels(fixture)).toEqual([]);
    expect(toggleButton(fixture, 'Week').getAttribute('aria-checked')).toBe('true');
  });

  it('keeps a readonly standalone toggle focusable and prevents changes until unlocked', () => {
    const fixture = TestBed.createComponent(ButtonToggle);
    fixture.componentRef.setInput('readonly', true);
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    const ripple = fixture.debugElement.query(By.directive(Ripple)).injector.get(Ripple);
    expect(ripple.disabled()).toBe(true);
    expect(button.disabled).toBe(false);
    expect(button.getAttribute('aria-disabled')).toBe('true');
    button.focus();
    button.click();
    fixture.detectChanges();
    expect(document.activeElement).toBe(button);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    fixture.componentRef.setInput('readonly', false);
    fixture.detectChanges();
    expect(ripple.disabled()).toBe(false);
    expect(button.hasAttribute('aria-disabled')).toBe(false);
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });

  it('preserves initially checked siblings on the first multiple selection', () => {
    TestBed.overrideTemplate(ButtonToggleHost, `
      <ngs-button-toggle-group multiple>
        <ngs-button-toggle value="red" checked>Red</ngs-button-toggle>
        <ngs-button-toggle value="green" checked disabled>Green</ngs-button-toggle>
        <ngs-button-toggle value="blue">Blue</ngs-button-toggle>
      </ngs-button-toggle-group>
    `);
    const fixture = TestBed.createComponent(ButtonToggleHost);
    fixture.detectChanges();
    const group = fixture.debugElement.query(By.directive(ButtonToggleGroup)).injector.get(ButtonToggleGroup);
    toggleButton(fixture, 'Red').click();
    fixture.detectChanges();
    expect(group.value()).toEqual(['green']);
    expect(selectionIndicatorLabels(fixture)).toEqual(['Green']);
    toggleButton(fixture, 'Blue').click();
    fixture.detectChanges();
    expect(group.value()).toEqual(['green', 'blue']);
    expect(selectionIndicatorLabels(fixture)).toEqual(['Green', 'Blue']);
  });

  it('fills the toggle height even if the group wraps onto several rows', () => {
    const fixture = TestBed.createComponent(ButtonToggleHost);
    fixture.detectChanges();
    const group = fixture.nativeElement.querySelector('ngs-button-toggle-group') as HTMLElement;
    group.style.setProperty('--ngs-button-toggle-button-height', '35px');
    group.style.width = '90px';
    for (const button of group.querySelectorAll('button')) {
      expect(button.clientHeight).toBeGreaterThanOrEqual(35);
      expect(button.clientHeight).toBe(button.parentElement!.clientHeight);
    }
  });

  it('moves the single tab stop and checked state together, including in RTL', () => {
    const fixture = TestBed.createComponent(ButtonToggleHost);
    fixture.detectChanges();
    const green = toggleButton(fixture, 'Green');
    const blue = toggleButton(fixture, 'Blue');
    expect(green.tabIndex).toBe(0);
    expect(blue.tabIndex).toBe(-1);
    green.focus();
    green.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(blue);
    expect(blue.getAttribute('aria-checked')).toBe('true');
    expect(green.tabIndex).toBe(-1);
    expect(blue.tabIndex).toBe(0);
    fixture.nativeElement.dir = 'rtl';
    blue.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(green);
    expect(green.getAttribute('aria-checked')).toBe('true');
    fixture.componentInstance.readonly.set(true);
    fixture.detectChanges();
    green.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(blue);
    expect(green.getAttribute('aria-checked')).toBe('true');
    expect(blue.getAttribute('aria-checked')).toBe('false');
  });

  it('lets an initially checked standalone button toggle off and on', () => {
    const fixture = TestBed.createComponent(ButtonToggle);
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-pressed')).toBe('false');
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-pressed')).toBe('true');
  });

  it('restores press feedback only after both group restrictions are lifted', () => {
    const fixture = TestBed.createComponent(ButtonToggleHost);
    fixture.detectChanges();
    const ripple = fixture.debugElement.query(By.directive(Ripple)).injector.get(Ripple);
    const group = fixture.componentInstance;
    expect(ripple.disabled()).toBe(false);
    group.readonly.set(true);
    fixture.detectChanges();
    expect(ripple.disabled()).toBe(true);
    group.disabled.set(true);
    group.readonly.set(false);
    fixture.detectChanges();
    expect(ripple.disabled()).toBe(true);
    group.disabled.set(false);
    fixture.detectChanges();
    expect(ripple.disabled()).toBe(false);
  });

  it('renders the selection indicator only in the selected toggle', async () => {
    await TestBed.configureTestingModule({
      imports: [ButtonToggleHost],
    }).compileComponents();

    const fixture: ComponentFixture<ButtonToggleHost> = TestBed.createComponent(ButtonToggleHost);
    fixture.detectChanges();

    expect(selectionIndicatorLabels(fixture)).toEqual(['Green']);
    expect(selectedIndicatorDisplay(fixture)).not.toBe('none');

    fixture.componentInstance.value.set('blue');
    fixture.detectChanges();

    expect(selectionIndicatorLabels(fixture)).toEqual(['Blue']);

    toggleButton(fixture, 'Red').click();
    fixture.detectChanges();

    expect(selectionIndicatorLabels(fixture)).toEqual(['Red']);
  });
});

function toggleButton(
  fixture: ComponentFixture<ButtonToggleHost>,
  label: string,
): HTMLButtonElement {
  const host = fixture.nativeElement as HTMLElement;
  const button = Array.from(host.querySelectorAll<HTMLButtonElement>('button')).find(
    (candidate) => candidate.textContent?.trim() === label,
  );

  if (!button) {
    throw new Error(`Button toggle "${label}" was not found`);
  }

  return button;
}

function selectedIndicatorDisplay(fixture: ComponentFixture<ButtonToggleHost>): string {
  const host = fixture.nativeElement as HTMLElement;
  const indicator = host.querySelector<HTMLElement>(
    '.ngs-button-toggle-checked .ngs-button-toggle-selection-indicator',
  );

  if (!indicator) {
    throw new Error('Selected button toggle indicator was not found');
  }

  return getComputedStyle(indicator).display;
}

function selectionIndicatorLabels(fixture: ComponentFixture<ButtonToggleHost>): string[] {
  const host = fixture.nativeElement as HTMLElement;

  return Array.from(
    host.querySelectorAll<HTMLElement>('ngs-button-toggle'),
  )
    .filter((toggle) => toggle.querySelector('.ngs-button-toggle-selection-indicator'))
    .map((toggle) => toggle.textContent?.trim() ?? '');
}
