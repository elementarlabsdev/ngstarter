import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Avatar } from './avatar';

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
