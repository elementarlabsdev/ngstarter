export type NgsThemeColorScheme = 'light' | 'dark';
export type NgsThemeColorPreset = 'default';

export type NgsThemeCssProperties = Record<`--ngs-${string}`, string>;

export interface NgsThemeColorPresetDefinition {
  id: NgsThemeColorPreset;
  label: string;
  swatch: string;
  light: NgsThemeCssProperties;
  dark: NgsThemeCssProperties;
}

// Keep the public preset API, but leave all values to the loaded stylesheet.
export const NGS_THEME_PRESET_PROPERTY_NAMES: Array<keyof NgsThemeCssProperties> = [
  '--ngs-color-primary-seed',
  '--ngs-color-primary',
  '--ngs-color-on-primary',
  '--ngs-color-primary-container',
  '--ngs-color-on-primary-container',
  '--ngs-color-secondary',
  '--ngs-color-on-secondary',
  '--ngs-color-secondary-container',
  '--ngs-color-on-secondary-container',
  '--ngs-color-tertiary',
  '--ngs-color-on-tertiary',
  '--ngs-color-tertiary-container',
  '--ngs-color-on-tertiary-container',
  '--ngs-color-info',
  '--ngs-color-on-info',
  '--ngs-color-info-container',
  '--ngs-color-on-info-container',
  '--ngs-state-selected-bg',
  '--ngs-state-selected-color',
  '--ngs-state-focus-ring',
  '--ngs-color-primary-100',
  '--ngs-color-primary-200',
  '--ngs-color-primary-300',
  '--ngs-color-primary-400',
  '--ngs-color-primary-500',
  '--ngs-color-primary-600',
  '--ngs-color-secondary-100',
  '--ngs-color-secondary-200',
  '--ngs-color-secondary-300',
  '--ngs-color-secondary-400',
  '--ngs-color-secondary-fixed',
  '--ngs-color-on-secondary-fixed',
  '--ngs-color-tertiary-100',
  '--ngs-color-tertiary-200',
  '--ngs-color-tertiary-300',
  '--ngs-color-tertiary-700',
  '--ngs-color-tertiary-800',
  '--ngs-button-tonal-bg',
  '--ngs-button-tonal-color',
  '--ngs-button-outlined-border',
  '--ngs-field-border-focus-color',
  '--ngs-dropdown-item-selected-bg',
  '--ngs-dropdown-item-selected-color',
  '--ngs-nav-item-active-color',
  '--ngs-nav-item-active-bg',
  '--ngs-nav-item-active-icon-color',
];

const defaultPreset: NgsThemeColorPresetDefinition = {
  id: 'default',
  label: 'Default',
  swatch: 'var(--ngs-color-primary)',
  get light() {
    return getNgsThemePresetProperties(this.id, 'light');
  },
  get dark() {
    return getNgsThemePresetProperties(this.id, 'dark');
  },
};

export const NGS_THEME_COLOR_PRESETS: readonly NgsThemeColorPresetDefinition[] = [defaultPreset];
export const NGS_THEME_COLOR_PRESET_IDS: readonly NgsThemeColorPreset[] = ['default'];

export function getNgsThemePreset(
  _preset: NgsThemeColorPreset = 'default',
): NgsThemeColorPresetDefinition {
  return defaultPreset;
}

/** Resolve the requested CSS scope without switching the application theme.
 * Returns an empty map during SSR or when no theme stylesheet is loaded.
 */
export function getNgsThemePresetProperties(
  preset: NgsThemeColorPreset = 'default',
  colorScheme: NgsThemeColorScheme = 'light',
): NgsThemeCssProperties {
  if (typeof document === 'undefined' || !document.body || !document.defaultView) return {};

  const scope = document.createElement('div');
  scope.hidden = true;
  scope.dataset['ngsTheme'] = preset;
  scope.dataset['ngsColorScheme'] = colorScheme;
  document.body.appendChild(scope);
  try {
    const styles = document.defaultView.getComputedStyle(scope);
    const result: NgsThemeCssProperties = {};
    for (const name of NGS_THEME_PRESET_PROPERTY_NAMES) {
      const value = styles.getPropertyValue(name).trim();
      if (value) result[name] = value;
    }
    return result;
  } finally {
    scope.remove();
  }
}

export function getNgsThemePresetCssText(
  preset: NgsThemeColorPreset = 'default',
  colorScheme: NgsThemeColorScheme = 'light',
): string {
  return Object.entries(getNgsThemePresetProperties(preset, colorScheme))
    .map(([name, value]) => `${name}: ${value};`)
    .join('\n');
}
