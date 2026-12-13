import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection
} from '@angular/core';
import { provideRouter, TitleStrategy, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { FullscreenOverlayContainer, OverlayContainer } from '@angular/cdk/overlay';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay, withNoIncrementalHydration } from '@angular/platform-browser';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideStore } from '@ngrx/store';
import { provideNativeDateAdapter } from '@ngstarter-ui/components/datepicker';
import {
  ENVIRONMENT,
  EnvironmentService,
  GlobalStore,
  provideNgsTheme,
  ThemeManagerService,
} from '@ngstarter-ui/components/core';
import { LayoutSidebarStore } from '@ngstarter-ui/components/layout';
import { ColorSchemeStore } from '@ngstarter-ui/components/color-scheme';
import { DocsTitleStrategy } from './seo/docs-title-strategy';

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: OverlayContainer, useClass: FullscreenOverlayContainer },
    ColorSchemeStore,
    provideBrowserGlobalErrorListeners(),
    provideAppInitializer(() => import('./docs-icons').then(({ registerDocsIcons }) => registerDocsIcons())),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(
      routes,
      withInMemoryScrolling({
        anchorScrolling: 'enabled',
        scrollPositionRestoration: 'top',
      }),
      withViewTransitions()
    ),
    provideClientHydration(withEventReplay(), withNoIncrementalHydration()),
    provideHttpClient(withFetch()),
    provideStore(),
    provideNativeDateAdapter(),
    provideNgsTheme({
      theme: 'default',
      colorScheme: 'auto',
      colorPreset: 'default',
      storageKey: 'ngs-docs-default-v1',
    }),
    provideAppInitializer(() => {
      const envService = inject(EnvironmentService);
      const globalStore = inject(GlobalStore);
      const layoutSidebarStore = inject(LayoutSidebarStore);
      inject(ColorSchemeStore);
      inject(ThemeManagerService);
      return new Promise((resolve, reject) => {
        layoutSidebarStore.showSidebarVisibility('root', true); // show or hide main sidebar on initial state
        globalStore.setPageTitle(envService.getValue('pageTitle', ''));
        resolve(true);
      });
    }),
    {
      provide: ENVIRONMENT,
      useValue: {
        pageTitle: 'NgStarter',
        siteUrl: 'https://docs.ngstarter.com',
      }
    },
    {
      provide: TitleStrategy,
      useClass: DocsTitleStrategy
    }
  ]
};
