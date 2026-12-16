import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay, withNoIncrementalHydration } from '@angular/platform-browser';
import { provideNgsTheme, ThemeManagerService } from '@ngstarter-ui/components/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(withEventReplay(), withNoIncrementalHydration()),
    provideNgsTheme({
      theme: 'ledger',
      colorScheme: 'light',
      colorPreset: 'default',
      persist: false,
    }),
    provideAppInitializer(() => {
      inject(ThemeManagerService);
    }),
  ]
};
