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
