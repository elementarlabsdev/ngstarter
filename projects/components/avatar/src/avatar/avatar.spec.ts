import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Avatar } from './avatar';
import { AvatarGroup } from '../avatar-group/avatar-group';
import { AvatarMore } from '../avatar-more/avatar-more';
import { AvatarTotal } from '../avatar-total/avatar-total';

describe('Avatar image fallback', () => {
  for (const appearance of ['default', 'initials', 'identicon']) {
    it(`restores the ${appearance} fallback when a replacement image fails`, () => {
      const fixture = TestBed.createComponent(Avatar);
      const host: HTMLElement = fixture.nativeElement;
      fixture.componentRef.setInput('appearance', appearance);
      fixture.componentRef.setInput('label', 'AM');
      fixture.componentRef.setInput('image', 'first.png');
      fixture.detectChanges();
      const image = host.querySelector('img')!;
      expect(host.querySelector('svg')).toBeTruthy();

      image.dispatchEvent(new Event('load'));
      fixture.detectChanges();
      expect(host.classList.contains('has-loaded-image')).toBe(true);
      expect(host.querySelector('svg')).toBeNull();

      fixture.componentRef.setInput('image', 'second.png');
      fixture.detectChanges();
      expect(host.classList.contains('has-loaded-image')).toBe(false);
      image.dispatchEvent(new Event('error'));
      fixture.detectChanges();
      expect(host.querySelector('svg')).toBeTruthy();

      image.dispatchEvent(new Event('load'));
      fixture.detectChanges();
      expect(host.querySelector('svg')).toBeNull();
    });
  }
});

describe('Avatar presentation', () => {
  it('switches between a fallback, label and generated initials', () => {
    const fixture = TestBed.createComponent(Avatar);
    const host: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    expect(host.querySelector('.fallback')).toBeTruthy();
    fixture.componentRef.setInput('label', 'LS');
    fixture.detectChanges();
    expect(host.querySelector('text')?.textContent).toBe('LS');
    expect(host.querySelector('.fallback')).toBeNull();

    fixture.componentRef.setInput('label', '');
    fixture.componentRef.setInput('key', 'Olivia Chen');
    fixture.componentRef.setInput('appearance', 'initials');
    fixture.detectChanges();
    expect(host.querySelector('text')?.textContent).toBe('OC');
    expect(host.querySelector('rect')).toBeNull();

    fixture.componentRef.setInput('key', 0);
    fixture.detectChanges();
    expect(host.querySelector('text')?.textContent).toBe('0');
  });

  it('retains the keyed pattern and tone across sizes, presence changes and image fallback', () => {
    const fixture = TestBed.createComponent(Avatar);
    const host: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('appearance', 'identicon');
    fixture.componentRef.setInput('key', 0);
    fixture.detectChanges();
    const identicon = () => host.querySelector<SVGSVGElement>('.generated-avatar')!;
    const tone = identicon().dataset['tone'];
    const pattern = identicon().querySelector('g')!.innerHTML;
    expect(tone).toBeDefined();

    for (const size of ['sm', 'default', 'lg']) {
      fixture.componentRef.setInput('size', size);
      fixture.componentRef.setInput('presenceIndicator', 'online');
      fixture.detectChanges();
      expect(identicon().dataset['tone']).toBe(tone);
      expect(identicon().querySelector('g')!.innerHTML).toBe(pattern);
      expect(identicon().nextElementSibling?.classList.contains('presence-indicator')).toBe(true);
    }

    fixture.componentRef.setInput('key', 1);
    fixture.detectChanges();
    expect(identicon().dataset['tone']).not.toBe(tone);

    fixture.componentRef.setInput('key', '0');
    fixture.componentRef.setInput('image', 'profile.png');
    fixture.detectChanges();
    const photo = host.querySelector('img')!;
    photo.dispatchEvent(new Event('load'));
    fixture.detectChanges();
    expect(identicon()).toBeNull();
    photo.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(identicon().dataset['tone']).toBe(tone);
    expect(identicon().querySelector('g')!.innerHTML).toBe(pattern);
  });

  it('keeps the identicon pattern when colors change and restores the theme when cleared', () => {
    const fixture = TestBed.createComponent(Avatar);
    const host: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('appearance', 'identicon');
    fixture.componentRef.setInput('key', 'Clara Wells');
    fixture.detectChanges();
    const pattern = () => Array.from(host.querySelectorAll('rect.filled'), rect => [rect.getAttribute('x'), rect.getAttribute('y')]);
    const initial = pattern();
    expect(host.querySelectorAll('rect:not(.filled)')).toHaveLength(1);
    expect(initial.length).toBeGreaterThan(0);
    expect(host.querySelector('rect[fill]')).toBeNull();
    fixture.componentRef.setInput('foregroundColors', ['123456']);
    fixture.componentRef.setInput('backgroundColors', ['#abcdef']);
    fixture.detectChanges();
    expect(pattern()).toEqual(initial);
    expect(host.querySelector('rect.filled')?.getAttribute('fill')).toBe('#123456');
    expect(host.querySelector('rect:not(.filled)')?.getAttribute('fill')).toBe('#abcdef');
    fixture.componentRef.setInput('foregroundColors', []);
    fixture.componentRef.setInput('backgroundColors', []);
    fixture.detectChanges();
    expect(host.querySelector('rect[fill]')).toBeNull();
  });

  it('updates size, variant and presence together without retaining stale classes', () => {
    const fixture = TestBed.createComponent(Avatar);
    const host: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    expect(host.hasAttribute('data-ngs-size')).toBe(false);
    for (const [size, variant, status] of [
      ['sm', 'plain', 'online'], ['md', 'solid', 'offline'], ['default', 'tonal', 'away'], ['lg', 'outlined', null]
    ]) {
      fixture.componentRef.setInput('size', size);
      fixture.componentRef.setInput('variant', variant);
      fixture.componentRef.setInput('presenceIndicator', status);
      fixture.detectChanges();
      expect(host.getAttribute('data-ngs-size')).toBe(size);
      expect(Array.from(host.classList).filter(name => name.startsWith('is-'))).toEqual(['is-' + variant]);
      const dot = host.querySelector('.presence-indicator');
      if (status) expect(dot?.classList.contains('is-' + status)).toBe(true);
      else expect(dot).toBeNull();
    }
  });

  it('activates a clickable avatar once per keyboard action and removes it from tab order when static', () => {
    const fixture = TestBed.createComponent(Avatar);
    const host: HTMLElement = fixture.nativeElement;
    let count = 0;
    host.addEventListener('click', () => count++);
    fixture.componentRef.setInput('clickable', true);
    fixture.detectChanges();
    expect(host.tabIndex).toBe(0);
    expect(host.getAttribute('role')).toBe('button');
    for (const key of ['Enter', ' ', 'Escape']) host.dispatchEvent(new KeyboardEvent('keydown', { key }));
    expect(count).toBe(2);
    fixture.componentRef.setInput('clickable', false);
    fixture.detectChanges();
    expect(host.hasAttribute('tabindex')).toBe(false);
    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(count).toBe(2);
  });

  it('clears both automatic colors when the input is removed', () => {
    const fixture = TestBed.createComponent(Avatar);
    const host: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('automaticColor', '#abc');
    fixture.detectChanges();
    expect(host.style.getPropertyValue('--ngs-avatar-color')).toBeTruthy();
    fixture.componentRef.setInput('automaticColor', undefined);
    fixture.detectChanges();
    expect(host.style.getPropertyValue('--ngs-avatar-bg')).toBe('');
    expect(host.style.getPropertyValue('--ngs-avatar-color')).toBe('');
  });
});

@Component({
  imports: [Avatar, AvatarGroup, AvatarMore, AvatarTotal],
  template: `
    <ngs-avatar-group size="sm">
      <ngs-avatar label="OC" role="img" tabindex="-1"/>
      <ngs-avatar label="LS" size="lg"/>
      <ngs-avatar-more/>
      <button ngs-avatar-more type="button">+12</button>
      <ngs-avatar-total size="default">15</ngs-avatar-total>
    </ngs-avatar-group>
  `
})
class AvatarGroupFixture {}

describe('Avatar group', () => {
  it('keeps group sizing inheritable and distinguishes projected counters from the default ellipsis', () => {
    const fixture = TestBed.createComponent(AvatarGroupFixture);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const group = host.querySelector('ngs-avatar-group')!;
    const [first, second] = Array.from(group.querySelectorAll<HTMLElement>('ngs-avatar'));
    expect(group.getAttribute('data-ngs-size')).toBe('sm');
    expect(first.hasAttribute('data-ngs-size')).toBe(false);
    expect(first.getAttribute('role')).toBe('img');
    expect(first.tabIndex).toBe(-1);
    expect(second.getAttribute('data-ngs-size')).toBe('lg');
    expect(group.querySelector('ngs-avatar-more')?.textContent).toBe('…');
    expect(group.querySelector('button')?.textContent).toBe('+12');
    expect(group.querySelector('ngs-avatar-total')?.textContent).toBe('15');
  });
});
