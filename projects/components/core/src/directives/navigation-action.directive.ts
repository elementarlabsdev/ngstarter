import { booleanAttribute, Directive, effect, ElementRef, inject, input, Renderer2 } from '@angular/core';

/** Shared keyboard and disabled behavior for navigation items rendered as buttons, links or custom elements. */
@Directive({
  selector: '[ngsNavigationAction]',
  host: {
    '[attr.role]': 'native ? null : "button"',
    '[attr.tabindex]': 'disabled() ? -1 : native ? null : 0',
    '[attr.disabled]': 'disabled() ? "" : null',
    '[attr.aria-disabled]': 'disabled() ? "true" : null',
    '(keydown)': 'onKeydown($event)',
  },
})
export class NavigationActionDirective {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly native = ['BUTTON', 'A'].includes(this.element.tagName);
  readonly disabled = input(false, { transform: booleanAttribute });

  constructor() {
    const renderer = inject(Renderer2);
    effect(onCleanup => {
      if (!this.disabled()) return;

      // Block router links and consumer click handlers as well as the item's own activation.
      onCleanup(renderer.listen(this.element, 'click', (event: MouseEvent) => {
        event.preventDefault();
        event.stopImmediatePropagation();
      }, { capture: true }));
    });
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.native || this.disabled() || event.target !== this.element || event.defaultPrevented ||
        (event.key !== 'Enter' && event.key !== ' ')) return;

    event.preventDefault();
    if (!event.repeat) this.element.click();
  }
}
