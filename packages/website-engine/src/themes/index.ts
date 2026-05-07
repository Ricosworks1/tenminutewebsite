import { Theme, ThemeName } from '../types';

export const themes: Record<ThemeName, Theme> = {
  minimal: {
    name: 'minimal',
    label: 'Minimal',
    primary: '#111827',
    primaryDark: '#030712',
    accent: '#6366f1',
    bg: '#ffffff',
    text: '#111827',
    textLight: '#6b7280',
    fontFamily: "'Inter', sans-serif",
  },
  bold: {
    name: 'bold',
    label: 'Bold',
    primary: '#dc2626',
    primaryDark: '#991b1b',
    accent: '#f59e0b',
    bg: '#ffffff',
    text: '#111827',
    textLight: '#6b7280',
    fontFamily: "'Poppins', sans-serif",
  },
  elegant: {
    name: 'elegant',
    label: 'Elegant',
    primary: '#1e3a5f',
    primaryDark: '#0f1e32',
    accent: '#c9a84c',
    bg: '#fafaf9',
    text: '#1c1917',
    textLight: '#78716c',
    fontFamily: "'Playfair Display', serif",
  },
  tech: {
    name: 'tech',
    label: 'Tech',
    primary: '#0ea5e9',
    primaryDark: '#0369a1',
    accent: '#22d3ee',
    bg: '#0f172a',
    text: '#f1f5f9',
    textLight: '#94a3b8',
    fontFamily: "'Space Grotesk', sans-serif",
  },
  warm: {
    name: 'warm',
    label: 'Warm',
    primary: '#b45309',
    primaryDark: '#78350f',
    accent: '#f59e0b',
    bg: '#fffbeb',
    text: '#1c1917',
    textLight: '#78716c',
    fontFamily: "'Lora', serif",
  },
  dark: {
    name: 'dark',
    label: 'Dark',
    primary: '#8b5cf6',
    primaryDark: '#6d28d9',
    accent: '#34d399',
    bg: '#09090b',
    text: '#fafafa',
    textLight: '#a1a1aa',
    fontFamily: "'DM Sans', sans-serif",
  },
};

export function getTheme(name: ThemeName): Theme {
  return themes[name] ?? themes.minimal;
}
