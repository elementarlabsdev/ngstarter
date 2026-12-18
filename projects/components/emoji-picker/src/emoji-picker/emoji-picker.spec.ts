import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { OverlayContainer } from '@angular/cdk/overlay';
import { describe, expect, it } from 'vitest';
import { EmojiPickerTriggerForDirective } from '../emoji-picker-trigger-for.directive';
import { EmojiPicker } from './emoji-picker';

@Component({
  imports: [EmojiPickerTriggerForDirective, EmojiPicker],
  template: `
    <button [ngsEmojiPickerTriggerFor]="picker">Choose</button>
    <ng-template #picker><ngs-emoji-picker withSearch language="en" selectedEmoji="😀"/></ng-template>
  `,
})
class EmojiHost {}

describe('EmojiPicker', () => {
  it('keeps the optional search field hidden by default', () => {
    const fixture = TestBed.createComponent(EmojiPicker);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('input')).toBeNull();
  });

  it('refreshes the selected emoji label when changing the language of an open picker', async () => {
    const fixture = TestBed.createComponent(EmojiPicker);
    const host: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('selectedEmoji', '😀');
    fixture.componentRef.setInput('language', 'en');
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const selected = () => host.querySelector('[aria-pressed="true"]');
    const english = selected()?.getAttribute('aria-label');
    expect(english).toBeTruthy();
    fixture.componentRef.setInput('language', 'ru-RU');
    await fixture.whenStable();
    expect(selected()?.getAttribute('aria-label')).not.toBe(english);
    expect(selected()?.textContent?.trim()).toBe('😀');
  });

  it('filters, clears, restores the selection and closes on Escape without leaving a pane', async () => {
    const fixture = TestBed.createComponent(EmojiHost);
    const container = TestBed.inject(OverlayContainer).getContainerElement();
    fixture.autoDetectChanges();
    const trigger = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    trigger.click();
    await fixture.whenStable();
    const search = container.querySelector('input')!;
    const selected = () => container.querySelector('[aria-pressed="true"]');
    await expect.poll(() => selected()?.textContent?.trim()).toBe('😀');
    search.value = 'xyzqqmm';
    search.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(container.querySelector('[role="status"]')?.textContent).toContain('No matching emoji');
    container.querySelector<HTMLButtonElement>('[aria-label="Clear search"]')!.click();
    await fixture.whenStable();
    expect(search.value).toBe('');
    expect(document.activeElement).toBe(search);
    expect(selected()?.textContent?.trim()).toBe('😀');
    search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(document.activeElement).toBe(trigger);
    expect(container.querySelector('.cdk-overlay-pane')).toBeNull();
    trigger.click();
    trigger.click();
    await fixture.whenStable();
    expect(container.querySelector('ngs-emoji-picker')).toBeNull();
  });
});
