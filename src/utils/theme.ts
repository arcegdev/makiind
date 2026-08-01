export const themeVars = {
  primary: '--color-primary',
  secondary: '--color-secondary',
  accent: '--color-accent',
  background: '--color-background',
  surface: '--color-surface',
  muted: '--color-muted',
  highlight: '--color-highlight',
  success: '--color-success',
  danger: '--color-danger',
  hover: '--color-hover',
  soft: '--color-soft',
} as const;

export const themePalette = {
  primary: '#b91da4',
  secondary: '#9c43ad',
  accent: '#ffffff',
  background: '#ffffff',
  surface: '#ffffff',
  muted: '#461341',
  highlight: '#ffffff',
  success: '#1fae74',
  danger: '#ef4444',
  hover: '#ff2c96',
  soft: '#ffffff',
} as const;

export const themeColors = {
  primary: 'var(--color-primary)',
  secondary: 'var(--color-secondary)',
  accent: 'var(--color-accent)',
  background: 'var(--color-background)',
  surface: 'var(--color-surface)',
  muted: 'var(--color-muted)',
  highlight: 'var(--color-highlight)',
  success: 'var(--color-success)',
  danger: 'var(--color-danger)',
  hover: 'var(--color-hover)',
  soft: 'var(--color-soft)',
} as const;

export const getThemeColor = (token: keyof typeof themePalette) => {
  if (typeof window === 'undefined') {
    return themePalette[token];
  }

  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(themeVars[token])
    .trim();

  return value || themePalette[token];
};

export const setThemeColor = (token: keyof typeof themePalette, value: string) => {
  if (typeof document === 'undefined') return;
  document.documentElement.style.setProperty(themeVars[token], value);
};

export const applyTheme = (palette: Partial<typeof themePalette>) => {
  Object.entries(palette).forEach(([token, value]) => {
    if (value) {
      setThemeColor(token as keyof typeof themePalette, value);
    }
  });
};
