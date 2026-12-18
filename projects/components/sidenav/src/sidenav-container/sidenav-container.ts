import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  contentChildren,
  effect,
  inject,
  input,
  NgZone,
  afterNextRender,
  signal,
  output,
} from '@angular/core';
import { Sidenav } from '../sidenav/sidenav';

export type AutoFocusTarget = 'dialog' | 'first-tabbable' | 'first-heading';

@Component({
  selector: 'ngs-sidenav-container',
  exportAs: 'ngsSidenavContainer',
  standalone: true,
  imports: [],
  templateUrl: './sidenav-container.html',
  styleUrl: './sidenav-container.scss',
  host: {
    'class': 'ngs-sidenav-container',
    '[class.is-settled]': '_isSettled()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidenavContainer {
  private _ngZone = inject(NgZone);
  protected _isSettled = signal(false);

  _sidenavs = contentChildren(Sidenav, {descendants: true});

  readonly backdropClick = output();

  hasBackdrop = input(true, {
    transform: booleanAttribute
  });

  autoFocus = input<AutoFocusTarget | string | boolean>(true);

  autosize = input(false, {
    transform: booleanAttribute
  });

  fixedWidth = input<number | string | null>(null);

  constructor() {
    afterNextRender(() => {
      this._ngZone.runOutsideAngular(() => {
        setTimeout(() => {
          this._isSettled.set(true);
        }, 100);
      });
    });
    effect(() => {
      const sidenavs = this._sidenavs();
      sidenavs.forEach(sidenav => {
        if (sidenav.opened()) {
          this._focusSidenav(sidenav);
        }
      });
    });
  }

  private _focusSidenav(sidenav: Sidenav): void {
    const autoFocus = this.autoFocus();

    if (autoFocus === false) {
      return;
    }

    this._ngZone.runOutsideAngular(() => {
      setTimeout(() => {
        const element = sidenav._elementRef.nativeElement;

        if (autoFocus === 'dialog' || autoFocus === true) {
          element.focus();
        } else if (autoFocus === 'first-tabbable') {
          const firstTabbable = element.querySelector(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          ) as HTMLElement;
          firstTabbable?.focus();
        } else if (typeof autoFocus === 'string' && autoFocus.length > 0) {
          const selectedElement = element.querySelector(autoFocus) as HTMLElement;
          selectedElement?.focus();
        }
      });
    });
  }

  _isShowingBackdrop(): boolean {
    return this._sidenavs().some(sidenav =>
      sidenav.opened() && sidenav.effectiveMode() !== 'side' && (this.hasBackdrop() || sidenav.isMobile())
    );
  }

  _onBackdropClicked(): void {
    this.backdropClick.emit();
    this._sidenavs().forEach(sidenav => {
      if (sidenav.opened()) {
        if (!sidenav.disableClose()) {
          sidenav.close();
        }
      }
    });
  }

  _getContentMarginLeft(): string {
    return this._contentMargin('start');
  }

  _getContentMarginRight(): string {
    return this._contentMargin('end');
  }

  private _contentMargin(position: 'start' | 'end'): string {
    const panel = this._sidenavs().find(s => s.position() === position && s.opened());
    if (!panel || panel.effectiveMode() === 'over') return '0px';

    const fixed = this.fixedWidth();
    if (fixed != null) return parseInt(String(fixed), 10) + 'px';

    return panel.collapsed() ? 'var(--ngs-sidenav-collapsed-width)' : 'var(--ngs-sidenav-width)';
  }
}
