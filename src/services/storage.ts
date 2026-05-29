import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings, Theme } from '../types';

const KEYS = {
  SETTINGS: 'codesnippets_settings',
  THEME: 'codesnippets_theme',
  AI_API_KEY: 'codesnippets_ai_key',
  AI_PROVIDER: 'codesnippets_ai_provider',
  ONBOARDED: 'codesnippets_onboarded',
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  fontSize: 14,
  defaultLanguage: 'JavaScript',
};


export async function getSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: Partial<AppSettings>): Promise<void> {
  const current = await getSettings();
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify({ ...current, ...settings }));
}

export async function getTheme(): Promise<Theme> {
  try {
    const theme = await AsyncStorage.getItem(KEYS.THEME);
    return (theme as Theme) || 'dark';
  } catch {
    return 'dark';
  }
}

export async function saveTheme(theme: Theme): Promise<void> {
  await AsyncStorage.setItem(KEYS.THEME, theme);
}

export async function isOnboarded(): Promise<boolean> {
  const val = await AsyncStorage.getItem(KEYS.ONBOARDED);
  return val === 'true';
}

export async function setOnboarded(): Promise<void> {
  await AsyncStorage.setItem(KEYS.ONBOARDED, 'true');
}



