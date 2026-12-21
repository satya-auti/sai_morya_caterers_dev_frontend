import { Injectable, signal } from '@angular/core';

export interface AppTheme {
  id: string;
  name: string;
  primary: string;
  primaryDark: string;
  primarySoft: string;
  secondary: string;
  accent: string;
  bg: string;
  surface: string;
  text: string;
  sidebarBg: string;
}

export const APP_THEMES: AppTheme[] = [
  {
    id: 'royal-maroon',
    name: 'Royal Maroon & Saffron',
    primary: '#6d1d26',
    primaryDark: '#4e1219',
    primarySoft: '#f9ecee',
    secondary: '#e87a1e',
    accent: '#f4b41a',
    bg: '#faf8f5',
    surface: '#ffffff',
    text: '#1f1d20',
    sidebarBg: 'linear-gradient(180deg, #6d1d26 0%, #4e1219 100%)'
  },
  {
    id: 'emerald-gold',
    name: 'Emerald & Gold',
    primary: '#14532d',
    primaryDark: '#0d3b20',
    primarySoft: '#eaf5ee',
    secondary: '#d97706',
    accent: '#fbbf24',
    bg: '#f6faf7',
    surface: '#ffffff',
    text: '#18241d',
    sidebarBg: 'linear-gradient(180deg, #14532d 0%, #0d3b20 100%)'
  },
  {
    id: 'royal-indigo',
    name: 'Royal Indigo & Amber',
    primary: '#1e3a8a',
    primaryDark: '#172554',
    primarySoft: '#eef2ff',
    secondary: '#ea580c',
    accent: '#f59e0b',
    bg: '#f8fafc',
    surface: '#ffffff',
    text: '#0f172a',
    sidebarBg: 'linear-gradient(180deg, #1e3a8a 0%, #172554 100%)'
  },
  {
    id: 'charcoal-copper',
    name: 'Classic Charcoal & Copper',
    primary: '#1f2937',
    primaryDark: '#111827',
    primarySoft: '#f3f4f6',
    secondary: '#c2410c',
    accent: '#f59e0b',
    bg: '#f9fafb',
    surface: '#ffffff',
    text: '#111827',
    sidebarBg: 'linear-gradient(180deg, #1f2937 0%, #111827 100%)'
  },
  {
    id: 'festive-plum',
    name: 'Festive Plum & Marigold',
    primary: '#701a75',
    primaryDark: '#4a044e',
    primarySoft: '#fdf4ff',
    secondary: '#ea580c',
    accent: '#facc15',
    bg: '#fdf9fd',
    surface: '#ffffff',
    text: '#241626',
    sidebarBg: 'linear-gradient(180deg, #701a75 0%, #4a044e 100%)'
  },
  {
    id: 'peacock-teal',
    name: 'Peacock Teal & Marigold',
    primary: '#0f4c5c',
    primaryDark: '#09323d',
    primarySoft: '#e8f4f7',
    secondary: '#e36414',
    accent: '#fbbf24',
    bg: '#f4f9fa',
    surface: '#ffffff',
    text: '#10242a',
    sidebarBg: 'linear-gradient(180deg, #0f4c5c 0%, #09323d 100%)'
  },
  {
    id: 'terracotta-olive',
    name: 'Terracotta & Olive',
    primary: '#7c2d12',
    primaryDark: '#571e0b',
    primarySoft: '#faeee9',
    secondary: '#4d7c0f',
    accent: '#f59e0b',
    bg: '#faf7f4',
    surface: '#ffffff',
    text: '#261812',
    sidebarBg: 'linear-gradient(180deg, #7c2d12 0%, #571e0b 100%)'
  },
  {
    id: 'midnight-bronze',
    name: 'Midnight Sapphire & Gold',
    primary: '#0f172a',
    primaryDark: '#020617',
    primarySoft: '#eef2f6',
    secondary: '#b45309',
    accent: '#fbbf24',
    bg: '#f8fafc',
    surface: '#ffffff',
    text: '#0f172a',
    sidebarBg: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)'
  },
  {
    id: 'saffron-burgundy',
    name: 'Saffron & Burgundy',
    primary: '#9a3412',
    primaryDark: '#6c220a',
    primarySoft: '#fdf0ea',
    secondary: '#7f1d1d',
    accent: '#facc15',
    bg: '#fffbf5',
    surface: '#ffffff',
    text: '#291711',
    sidebarBg: 'linear-gradient(180deg, #9a3412 0%, #6c220a 100%)'
  },
  {
    id: 'pine-sky',
    name: 'Deep Pine & Amber',
    primary: '#065f46',
    primaryDark: '#064e3b',
    primarySoft: '#e7f6f0',
    secondary: '#0284c7',
    accent: '#f59e0b',
    bg: '#f3faf7',
    surface: '#ffffff',
    text: '#0d261f',
    sidebarBg: 'linear-gradient(180deg, #065f46 0%, #064e3b 100%)'
  },
  {
    id: 'vibrant-orange-charcoal',
    name: 'Vibrant Orange & Charcoal',
    primary: '#ea580c',
    primaryDark: '#c2410c',
    primarySoft: '#fff1e8',
    secondary: '#1f2937',
    accent: '#facc15',
    bg: '#fff9f5',
    surface: '#ffffff',
    text: '#1f1a17',
    sidebarBg: 'linear-gradient(180deg, #ea580c 0%, #9a3412 100%)'
  },
  {
    id: 'sunset-orange-navy',
    name: 'Sunset Orange & Royal Navy',
    primary: '#d9480f',
    primaryDark: '#a63408',
    primarySoft: '#fff0e6',
    secondary: '#1e3a8a',
    accent: '#f59e0b',
    bg: '#fff8f3',
    surface: '#ffffff',
    text: '#18181b',
    sidebarBg: 'linear-gradient(180deg, #d9480f 0%, #1e3a8a 100%)'
  },
  {
    id: 'marigold-orange-teal',
    name: 'Marigold Orange & Deep Teal',
    primary: '#e85d04',
    primaryDark: '#b84700',
    primarySoft: '#fff2e5',
    secondary: '#0f4c5c',
    accent: '#f4b41a',
    bg: '#fffbf2',
    surface: '#ffffff',
    text: '#1c1917',
    sidebarBg: 'linear-gradient(180deg, #e85d04 0%, #0f4c5c 100%)'
  },
  {
    id: 'tangerine-espresso',
    name: 'Tangerine & Espresso',
    primary: '#c2410c',
    primaryDark: '#7c2d12',
    primarySoft: '#fdf0e8',
    secondary: '#431407',
    accent: '#fbbf24',
    bg: '#faf6f2',
    surface: '#ffffff',
    text: '#23150f',
    sidebarBg: 'linear-gradient(180deg, #c2410c 0%, #431407 100%)'
  }
];

const THEME_STORAGE_KEY = 'smc_theme_id';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly themes = APP_THEMES;
  readonly activeTheme = signal<AppTheme>(this.loadSavedTheme());

  constructor() {
    this.applyTheme(this.activeTheme());
  }

  selectTheme(themeId: string): void {
    const found = this.themes.find((t) => t.id === themeId) ?? this.themes[0];
    localStorage.setItem(THEME_STORAGE_KEY, found.id);
    this.activeTheme.set(found);
    this.applyTheme(found);
  }

  private loadSavedTheme(): AppTheme {
    const savedId = localStorage.getItem(THEME_STORAGE_KEY);
    return this.themes.find((t) => t.id === savedId) ?? this.themes[0];
  }

  private applyTheme(theme: AppTheme): void {
    const root = document.documentElement.style;
    root.setProperty('--smc-primary', theme.primary);
    root.setProperty('--smc-primary-dark', theme.primaryDark);
    root.setProperty('--smc-primary-soft', theme.primarySoft);
    root.setProperty('--smc-secondary', theme.secondary);
    root.setProperty('--smc-accent', theme.accent);
    root.setProperty('--smc-bg', theme.bg);
    root.setProperty('--smc-surface', theme.surface);
    root.setProperty('--smc-text', theme.text);
    root.setProperty('--smc-sidebar-bg', theme.sidebarBg);
  }
}
