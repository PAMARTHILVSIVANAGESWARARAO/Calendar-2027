import { useEffect, useState } from 'react';
import { AccentTheme, Language, PersonalEvent, ThemeMode } from '../types/calendar';

export const STORAGE_KEYS = {
  username: 'daymark_username',
  favorites: 'daymark_favorites_2027',
  events: 'daymark_events_2027',
  lang: 'daymark_lang',
  themeMode: 'daymark_theme_mode',
  accent: 'daymark_accent_color',
} as const;

export function useLocalStorageState<T>(key: string, initialValue: T) {
  const [state, setState] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) return JSON.parse(raw) as T;
    } catch {
      // Fallback to initial value
    }
    return initialValue;
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [key, state]);

  return [state, setState] as const;
}

export function useUserPreferences() {
  const [userName, setUserNameState] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.username)?.trim() || '';
    } catch {
      return '';
    }
  });

  const setUserName = (name: string) => {
    const cleaned = name.trim();
    setUserNameState(cleaned);
    try {
      if (cleaned) {
        localStorage.setItem(STORAGE_KEYS.username, cleaned);
      } else {
        localStorage.removeItem(STORAGE_KEYS.username);
      }
    } catch {
      // Ignore storage errors
    }
  };

  const [favorites, setFavorites] = useLocalStorageState<string[]>(STORAGE_KEYS.favorites, []);
  const [events, setEvents] = useLocalStorageState<PersonalEvent[]>(STORAGE_KEYS.events, []);
  const [lang, setLang] = useLocalStorageState<Language>(STORAGE_KEYS.lang, 'en');
  const [themeMode, setThemeMode] = useLocalStorageState<ThemeMode>(STORAGE_KEYS.themeMode, 'light');
  const [accent, setAccent] = useLocalStorageState<AccentTheme>(STORAGE_KEYS.accent, 'crimson');

  // Sync theme attributes to <html> so Tailwind v4 .dark + DaisyUI + accent palettes all update together
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', themeMode === 'dark');
    root.setAttribute('data-theme', themeMode === 'dark' ? 'dark' : 'light');
    root.setAttribute('data-accent', accent);
  }, [themeMode, accent]);

  const toggleFavorite = (dateKey: string) => {
    setFavorites((prev) =>
      prev.includes(dateKey) ? prev.filter((d) => d !== dateKey) : [...prev, dateKey].sort()
    );
  };

  const addEvent = (dateKey: string, title: string, time?: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const newEvent: PersonalEvent = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      dateKey,
      title: trimmed,
      time: time?.trim() || undefined,
      createdAt: Date.now(),
    };
    setEvents((prev) => [...prev, newEvent]);
  };

  const removeEvent = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  return {
    userName,
    setUserName,
    favorites,
    toggleFavorite,
    events,
    addEvent,
    removeEvent,
    lang,
    setLang,
    themeMode,
    setThemeMode,
    accent,
    setAccent,
  };
}
