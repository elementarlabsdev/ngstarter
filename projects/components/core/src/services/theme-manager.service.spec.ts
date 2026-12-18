import { TestBed } from '@angular/core/testing';
import { provideNgsTheme } from '../tokens/theme.token';
import { ThemeManagerService } from './theme-manager.service';

describe('ThemeManagerService', () => {
  it('ignores a retired theme and preserves the saved color scheme', () => {
    const storageKey = 'ngs-test-retired-theme';
    localStorage.setItem(storageKey, JSON.stringify({ theme: 'retired', colorScheme: 'dark' }));
    try {
      TestBed.configureTestingModule({ providers: [provideNgsTheme({ storageKey })] });
      const manager = TestBed.inject(ThemeManagerService);
      expect(manager.theme()).toBe('default');
      expect(manager.colorScheme()).toBe('dark');

      manager.setColorScheme('light');
      expect(JSON.parse(localStorage.getItem(storageKey)!)).toMatchObject({
        theme: 'default',
        colorScheme: 'light',
      });
    } finally {
      localStorage.removeItem(storageKey);
    }
  });
});
