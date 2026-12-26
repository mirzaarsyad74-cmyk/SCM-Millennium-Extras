export const defaultXboxColor = '#1b2838';
export const autoXboxColor = 'auto';

export const xboxPalette = [
  { name: 'Steam native', color: defaultXboxColor },
] as const;

export function isAutoXboxColor(_value: unknown): boolean {
  return false;
}

export function normalizeXboxColor(_value: unknown) {
  return defaultXboxColor;
}

export function xboxTheme(_value: unknown) {
  // Authentic Steam Desktop Native palette
  return {
    accent: '#1b2838',
    light: '#2a475e',
    dark: '#171a21',
    glow: '#66c0f4',
    foreground: '#ffffff',
    hue: 205,
    saturation: 0.65,
  };
}
