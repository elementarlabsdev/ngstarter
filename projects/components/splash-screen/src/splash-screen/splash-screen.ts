import {
  afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, inject, input, numberAttribute,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { filter, Observable, of, switchMap, take, takeUntil, timer } from 'rxjs';
import { NavigationEnd, Router } from '@angular/router';
import { SplashScreenStore } from '../splash-screen.store';

@Component({
  selector: 'ngs-splash-screen',
  exportAs: 'ngsSplashScreen',
  templateUrl: './splash-screen.html',
  styleUrl: './splash-screen.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'class': 'ngs-splash-screen',
    '[class.hide]': '!visible()',
    '[attr.inert]': 'visible() ? null : ""',
    '[style.--ngs-splash-screen-hide-animation-duration]': 'animationDuration() + "ms"',
  },
})
export class SplashScreen {
  private readonly store = inject(SplashScreenStore);
  protected readonly visible = this.store.visible;

  readonly animationDuration = input(500, { transform: numberAttribute });
  readonly hideDelay = input(1000, { transform: numberAttribute });

  constructor() {
    const router = inject(Router);
    const destroyRef = inject(DestroyRef);
    const hidden = toObservable(this.visible).pipe(filter(visible => !visible));

    afterNextRender(() => {
      const ready: Observable<NavigationEnd | null> = router.navigated ? of(null) : router.events.pipe(filter(event => event instanceof NavigationEnd));
      ready.pipe(
        take(1),
        switchMap(() => timer(this.hideDelay())),
        takeUntil(hidden),
        takeUntilDestroyed(destroyRef),
      ).subscribe(() => this.store.hide());
    });
  }
}
