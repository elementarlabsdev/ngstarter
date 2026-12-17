import { afterNextRender, computed, ElementRef, inject, signal, type Signal } from '@angular/core';

export const defaultInks: string[] = [];

export function signatureColors(colors: Signal<string[]>) {
  const host = inject(ElementRef<HTMLElement>).nativeElement;
  const inks = signal<string[]>([]);
  afterNextRender({
    read: () => {
      const value = getComputedStyle(host).getPropertyValue('--ngs-signature-inks').trim();
      if (value) inks.set(value.split(/\s+/));
    },
  });

  return computed(() => colors() === defaultInks ? inks() : colors());
}
