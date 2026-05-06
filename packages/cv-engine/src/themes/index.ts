import { Theme, ThemeName } from '../types';

export const themes: Record<ThemeName, Theme> = {
  classic: {
    name: 'classic',
    label: 'Classic Red',
    accent: '#b43232',
    accentLight: '#d44444',
    text: '#333333',
  },
  navy: {
    name: 'navy',
    label: 'Navy Blue',
    accent: '#1a3a5c',
    accentLight: '#2c5f8a',
    text: '#1a2530',
  },
  emerald: {
    name: 'emerald',
    label: 'Emerald',
    accent: '#1a5c3a',
    accentLight: '#2a8a5a',
    text: '#1a2820',
  },
  slate: {
    name: 'slate',
    label: 'Slate',
    accent: '#2c3e50',
    accentLight: '#546e7a',
    text: '#263238',
  },
  warm: {
    name: 'warm',
    label: 'Warm Brown',
    accent: '#7b3f00',
    accentLight: '#a0522d',
    text: '#2c1a0e',
  },
  midnight: {
    name: 'midnight',
    label: 'Midnight',
    accent: '#1a1a2e',
    accentLight: '#16213e',
    text: '#0f0f1a',
  },
};

export function getTheme(name: ThemeName): Theme {
  return themes[name] ?? themes.classic;
}
