import { AccentPaletteOption, AccentTheme, Language } from '../types/calendar';

export const ACCENT_PALETTES: AccentPaletteOption[] = [
  {
    id: 'crimson',
    label: 'Crimson',
    labelTe: 'క్రిమ్సన్',
    swatchLight: '#f02d4e',
    swatchDark: '#f43f5e',
    contrastInk: '#ffffff',
  },
  {
    id: 'cobalt',
    label: 'Cobalt',
    labelTe: 'కోబాల్ట్',
    swatchLight: '#2563eb',
    swatchDark: '#3b82f6',
    contrastInk: '#ffffff',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    labelTe: 'ఎమరాల్డ్',
    swatchLight: '#0f766e',
    swatchDark: '#14b8a6',
    contrastInk: '#ffffff',
  },
  {
    id: 'amber',
    label: 'Amber',
    labelTe: 'అంబర్',
    swatchLight: '#d97706',
    swatchDark: '#f59e0b',
    contrastInk: '#14171f',
  },
  {
    id: 'plum',
    label: 'Plum',
    labelTe: 'ప్లమ్',
    swatchLight: '#7c3aed',
    swatchDark: '#8b5cf6',
    contrastInk: '#ffffff',
  },
];

export function getAccentHex(accent: AccentTheme, mode: 'light' | 'dark'): string {
  const palette = ACCENT_PALETTES.find((p) => p.id === accent) ?? ACCENT_PALETTES[0];
  return mode === 'dark' ? palette.swatchDark : palette.swatchLight;
}

export const MONTH_NAMES: Record<Language, string[]> = {
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  te: [
    'జనవరి',
    'ఫిబ్రవరి',
    'మార్చి',
    'ఏప్రిల్',
    'మే',
    'జూన్',
    'జూలై',
    'ఆగస్టు',
    'సెప్టెంబర్',
    'అక్టోబర్',
    'నవంబర్',
    'డిసెంబర్',
  ],
};

export const MONTH_SHORT: Record<Language, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  te: ['జన', 'ఫిబ్ర', 'మార్చి', 'ఏప్రి', 'మే', 'జూన్', 'జూలై', 'ఆగ', 'సెప్టె', 'అక్టో', 'నవ', 'డిసె'],
};

export const WEEKDAYS_FULL: Record<Language, string[]> = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  te: ['ఆదివారం', 'సోమవారం', 'మంగళవారం', 'బుధవారం', 'గురువారం', 'శుక్రవారం', 'శనివారం'],
};

export const WEEKDAYS_SHORT: Record<Language, string[]> = {
  en: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
  te: ['ఆది', 'సోమ', 'మంగ', 'బుధ', 'గురు', 'శుక్ర', 'శని'],
};
