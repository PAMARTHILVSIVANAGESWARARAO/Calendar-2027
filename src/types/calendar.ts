export type Language = 'en' | 'te';

export type AccentTheme = 'crimson' | 'cobalt' | 'emerald' | 'amber' | 'plum';

export type ThemeMode = 'light' | 'dark';

export type ViewRoute = 'landing' | 'calendar';

export type CalendarLayoutMode = 'month' | 'year';

export type RightPanelTab = 'festivals' | 'favorites' | 'widgets' | 'notes';

export type FestivalFilter = 'all' | 'major' | 'ekadashi' | 'moon' | 'observance';

export interface LocalizedText {
  en: string;
  te: string;
}

export interface LocalizedList {
  en: string[];
  te: string[];
}

export interface DayDetail {
  dd: number;
  mm: number;
  yy: number;
  astrology: LocalizedText;
  festivals: LocalizedList;
}

export interface MonthData {
  id: number;
  name: string;
  total_days: number;
  days: number[];
  image: string;
  daily_details: DayDetail[];
}

export interface PersonalEvent {
  id: string;
  dateKey: string; // YYYY-MM-DD
  title: string;
  time?: string;
  createdAt: number;
}

export interface FlatFestival {
  dateKey: string;
  dd: number;
  mm: number;
  yy: number;
  nameEn: string;
  nameTe: string;
  astrologyEn: string;
  astrologyTe: string;
  category: Exclude<FestivalFilter, 'all'>;
}

export interface AccentPaletteOption {
  id: AccentTheme;
  label: string;
  labelTe: string;
  swatchLight: string;
  swatchDark: string;
  contrastInk: string;
}
