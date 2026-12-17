import type { OverlayRef } from '@angular/cdk/overlay';

/** Navigate the rendered grid so custom headers and the two-month view share the same order. */
export function connectPickerKeyboard(overlay: OverlayRef, close: () => void): void {
  const panel = overlay.overlayElement;
  const origin = panel.ownerDocument.activeElement;
  overlay.keydownEvents().subscribe(event => {
    const focused = panel.ownerDocument.activeElement;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      if (origin instanceof HTMLElement) origin.focus({ preventScroll: true });
      return;
    }

    if (event.key === 'Tab' && !panel.contains(focused)) {
      close();
      return;
    }

    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const cells = Array.from(panel.querySelectorAll<HTMLElement>('.ngs-calendar-cell[tabindex]'));
    if (!cells.length) return;
    const index = cells.findIndex(cell => cell === focused);
    if (index >= 0 && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      cells[index].click();
      if (!overlay.hasAttached() && origin instanceof HTMLElement) origin.focus({ preventScroll: true });
      return;
    }
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    if (index < 0 && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) return;
    event.preventDefault();
    const anchor = cells.find(c => c.classList.contains('ngs-calendar-cell-selected'))
      ?? cells.find(c => c.classList.contains('ngs-calendar-cell-today')) ?? cells[0];
    const columns = cells[0].closest('tr')?.children.length || 7;
    const rtl = getComputedStyle(panel).direction === 'rtl';
    const offset = event.key === 'ArrowDown' ? columns : event.key === 'ArrowUp' ? -columns :
      (event.key === 'ArrowRight') !== rtl ? 1 : -1;
    const next = index < 0 ? anchor : cells[index + offset];
    next?.focus();
  });
}
