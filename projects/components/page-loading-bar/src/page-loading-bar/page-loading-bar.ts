import { booleanAttribute, ChangeDetectionStrategy, Component, DestroyRef, inject, input, signal } from '@angular/core';
import { Subscription, timer } from 'rxjs';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';
import { take } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProgressBar, ProgressBarMode } from '@ngstarter-ui/components/progress-bar';

@Component({
  selector: 'ngs-page-loading-bar',
  exportAs: 'ngsPageLoadingBar',
  imports: [ProgressBar],
  templateUrl: './page-loading-bar.html',
  styleUrl: './page-loading-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs--page-loading-bar',
    '[class.is-visible]': 'visible()',
    '[class.is-fixed]': 'fixed()',
  },
})
export class PageLoadingBar {
  private readonly destroyRef = inject(DestroyRef);
  private pending?: Subscription;
  private navigationId?: number;

  readonly fixed = input(false, { transform: booleanAttribute });
  readonly mode = input<ProgressBarMode>('determinate');
  protected readonly visible = signal(false);
  protected readonly value = signal(0);

  constructor() {
    inject(Router).events.pipe(takeUntilDestroyed()).subscribe(event => {
      if (event instanceof NavigationStart) {
        this.pending?.unsubscribe();
        this.navigationId = event.id;
        this.visible.set(true);
        this.value.set(0);
        // Keep the indicator below completion while waiting for guards and resolvers.
        this.pending = timer(0, 250).pipe(take(6), takeUntilDestroyed(this.destroyRef))
          .subscribe(step => this.value.set((step + 1) * 15));
      } else if ((event instanceof NavigationEnd || event instanceof NavigationCancel || event instanceof NavigationError)
          && this.navigationId === event.id) {
        this.pending?.unsubscribe();
        this.navigationId = undefined;
        if (event instanceof NavigationEnd) {
          this.value.set(100);
          this.pending = timer(250).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.visible.set(false));
        } else {
          this.visible.set(false);
        }
      }
    });
  }
}
