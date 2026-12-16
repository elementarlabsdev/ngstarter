import { getNgsThemePreset, getNgsThemePresetCssText, getNgsThemePresetProperties } from './theme-presets';

describe('CSS theme presets', () => {
  it('reads each scheme from CSS and leaves the active theme intact', () => {
    const style = document.createElement('style');
    style.textContent = `
      [data-ngs-theme="default"][data-ngs-color-scheme="light"] { --ngs-color-primary: CanvasText; }
      [data-ngs-theme="default"][data-ngs-color-scheme="dark"] { --ngs-color-primary: Canvas; }
    `;
    document.head.appendChild(style);
    const root = document.documentElement;
    const scheme = root.dataset['ngsColorScheme'];
    const children = document.body.childElementCount;
    try {
      expect(getNgsThemePreset().light['--ngs-color-primary']).toBe('CanvasText');
      expect(getNgsThemePreset().dark['--ngs-color-primary']).toBe('Canvas');
      expect(getNgsThemePresetCssText()).toContain('--ngs-color-primary: CanvasText;');
      style.textContent = '[data-ngs-theme="default"] { --ngs-color-primary: ButtonText; }';
      expect(getNgsThemePresetProperties()['--ngs-color-primary']).toBe('ButtonText');
      expect(root.dataset['ngsColorScheme']).toBe(scheme);
      expect(document.body.childElementCount).toBe(children);
    } finally {
      style.remove();
    }
  });
});
