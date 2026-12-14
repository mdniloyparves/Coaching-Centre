export type NeonThemeId = 'emerald' | 'amber' | 'indigo';

export interface NeonThemeOption {
  id: NeonThemeId;
  label: string;
  shortLabel: string;
  swatchHex: string;
  glowRgba: string;
}

export const NEON_THEME_STORAGE_KEY = 'secc_neon_accent_theme';

export const NEON_THEMES: NeonThemeOption[] = [
  {
    id: 'emerald',
    label: 'Emerald Green',
    shortLabel: 'Emerald',
    swatchHex: '#34D399',
    glowRgba: 'rgba(52, 211, 153, 0.55)',
  },
  {
    id: 'amber',
    label: 'Amber Gold',
    shortLabel: 'Amber',
    swatchHex: '#F59E0B',
    glowRgba: 'rgba(245, 158, 11, 0.55)',
  },
  {
    id: 'indigo',
    label: 'Royal Indigo',
    shortLabel: 'Indigo',
    swatchHex: '#818CF8',
    glowRgba: 'rgba(129, 140, 248, 0.6)',
  },
];

export function isValidNeonTheme(val: unknown): val is NeonThemeId {
  return val === 'emerald' || val === 'amber' || val === 'indigo';
}
