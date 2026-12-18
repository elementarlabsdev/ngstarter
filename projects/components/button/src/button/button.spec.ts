import '@angular/compiler';
import { NgTemplateOutlet } from '@angular/common';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Ripple, RIPPLE_GLOBAL_OPTIONS } from '@ngstarter-ui/components/core';
import { Icon } from '@ngstarter-ui/components/icon';
import { describe, expect, it } from 'vitest';
import { Button, ButtonSize } from './button';

@Component({
  imports: [Button],
  template: `<button ngsButton="filled" [size]="size()" [loading]="busy()" [loadingLabel]="status()">Save changes</button>`,
})
class ButtonHost {
  readonly status = signal<string | undefined>(undefined);
  readonly busy = signal(false);
  readonly size = signal<ButtonSize | undefined>(undefined);
}

@Component({
  imports: [Button, Icon, NgTemplateOutlet],
  template: `
    <ng-template #icon><ngs-icon name="fluent:add-24-regular" /></ng-template>
    <button ngsIconButton [fullWidth]="wide()" [loading]="busy()" loadingLabel="Saving" [size]="size()" aria-label="Add">
      <ng-container [ngTemplateOutlet]="icon" />
    </button>
  `,
})
class TemplateIconHost {
  readonly wide = signal(false);
  readonly busy = signal(false);
  readonly size = signal<ButtonSize | undefined>(undefined);
}

@Component({
  imports: [Button, Ripple],
  template: `
    <div ngsRipple>
      <button ngsIconButton [disableRipple]="off()" [loading]="busy()" aria-label="Menu">
        <span>Menu</span>
      </button>
    </div>
  `,
})
class NestedButtonHost {
  readonly off = signal(false);
  readonly busy = signal(false);
}

describe('Button press feedback', () => {
  function setup() {
    const fixture = TestBed.createComponent(NestedButtonHost);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const button = host.querySelector('button')!;
    const press = () => button.dispatchEvent(new MouseEvent('mousedown', { buttons: 1, detail: 1, bubbles: true }));
    const release = () => button.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    const waves = () => host.querySelectorAll<HTMLElement>('.ngs-ripple-element');
    return { fixture, button, press, release, waves };
  }

  it('runs one wave for a nested button and starts fading as soon as it is released', () => {
    const { button, press, release, waves } = setup();
    press();
    expect(waves()).toHaveLength(1);
    const wave = waves()[0];
    expect(button.contains(wave)).toBe(true);
    button.querySelector('.content')!.dispatchEvent(new MouseEvent('mouseleave'));
    expect(wave.style.opacity).toBe('');
    release();
    expect(wave.style.opacity).toBe('0');
    wave.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'transform' }));
    expect(wave.isConnected).toBe(true);
    wave.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'opacity' }));
    expect(waves()).toHaveLength(0);
  });

  it('waits for expansion when explicitly configured to finish it', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: RIPPLE_GLOBAL_OPTIONS, useValue: { terminateOnPointerUp: false } }],
    });
    const { press, release, waves } = setup();
    press();
    release();
    const wave = waves()[0];
    expect(wave.style.opacity).toBe('');
    wave.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'transform' }));
    expect(wave.style.opacity).toBe('0');
    wave.dispatchEvent(new TransitionEvent('transitioncancel', { propertyName: 'opacity' }));
    expect(waves()).toHaveLength(0);
  });

  it('respects disabled feedback and loading on the button itself', () => {
    const { fixture, press, release, waves } = setup();
    fixture.componentInstance.off.set(true);
    fixture.detectChanges();
    press();
    release();
    expect(waves()).toHaveLength(0);
    fixture.componentInstance.off.set(false);
    fixture.componentInstance.busy.set(true);
    fixture.detectChanges();
    press();
    expect(waves()).toHaveLength(0);
  });
});

describe('Button', () => {
  it('centers an icon projected through a template independently of label metrics', async () => {
    const fixture = TestBed.createComponent(TemplateIconHost);
    const host: HTMLElement = fixture.nativeElement;
    host.style.setProperty('--ngs-button-label-line-height', '20px');
    host.style.setProperty('--ngs-button-sm-label-inset', '2px');
    host.style.setProperty('--ngs-button-height', '44px');
    host.style.setProperty('--ngs-icon-size', '20px');
    for (const size of [undefined, 'sm', 'default', 'md', 'lg'] as const) {
      fixture.componentInstance.size.set(size);
      fixture.detectChanges();
      await fixture.whenStable();
      const button = host.querySelector('button')!.getBoundingClientRect();
      const icon = host.querySelector('ngs-icon')!.getBoundingClientRect();
      expect(icon.width).toBeGreaterThan(0);
      expect(icon.x + icon.width / 2).toBeCloseTo(button.x + button.width / 2, 1);
      expect(icon.y + icon.height / 2).toBeCloseTo(button.y + button.height / 2, 1);
    }
  });

  it('keeps a full-width icon action centered during loading', () => {
    const fixture = TestBed.createComponent(TemplateIconHost);
    const host: HTMLElement = fixture.nativeElement;
    host.style.display = 'block';
    host.style.width = '248px';
    fixture.componentInstance.wide.set(true);
    fixture.componentInstance.busy.set(true);
    fixture.detectChanges();
    const button = host.querySelector('button')!;
    expect(button.offsetWidth).toBe(248);
    expect(button.querySelector('.loading-label')).toBeNull();
    expect(button.querySelector('.ngs-button-loading-spinner')).toBeTruthy();
  });

  it('inherits the default size until the caller chooses a size', () => {
    const fixture = TestBed.createComponent(ButtonHost);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(button.hasAttribute('data-ngs-size')).toBe(false);
    fixture.componentInstance.size.set('lg');
    fixture.detectChanges();
    expect(button.dataset['ngsSize']).toBe('lg');
  });

  it('uses the theme size in compact containers for default and its md alias', () => {
    const fixture = TestBed.createComponent(ButtonHost);
    const host: HTMLElement = fixture.nativeElement;
    host.style.setProperty('--ngs-button-font-size', '14px');
    host.style.setProperty('--ngs-button-md-text-size', '15px');
    host.style.setProperty('--ngs-button-height', '35px');
    host.style.setProperty('--ngs-control-height-md', '39px');
    host.style.setProperty('--ngs-button-md-height', 'var(--ngs-control-height-md)');
    const button = host.querySelector('button')!;
    for (const size of [undefined, 'default', 'md', undefined] as const) {
      fixture.componentInstance.size.set(size);
      fixture.detectChanges();
      expect(getComputedStyle(button).fontSize).toBe(size ? '15px' : '14px');
      expect(button.offsetHeight).toBe(parseFloat(getComputedStyle(host).getPropertyValue(
        size ? '--ngs-control-height-md' : '--ngs-button-height',
      )));
    }
  });

  it('can show a label beside the spinner without changing the idle label', () => {
    const fixture = TestBed.createComponent(ButtonHost);
    fixture.componentInstance.status.set('Saving');
    fixture.componentInstance.busy.set(true);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.loading-label')?.textContent).toBe('Saving');
    fixture.componentInstance.busy.set(false);
    fixture.detectChanges();
    expect(el.querySelector('.loading-label')).toBeNull();
    expect(el.querySelector('button')?.textContent).toContain('Save changes');
  });

  it('keeps the action name and width while busy', () => {
    const fixture = TestBed.createComponent(ButtonHost);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    const width = button.offsetWidth;
    fixture.componentInstance.busy.set(true);
    fixture.detectChanges();
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.textContent).toContain('Save changes');
    expect(button.offsetWidth).toBe(width);
    fixture.componentInstance.busy.set(false);
    fixture.detectChanges();
    expect(button.disabled).toBe(false);
    expect(button.hasAttribute('aria-busy')).toBe(false);
  });
});
