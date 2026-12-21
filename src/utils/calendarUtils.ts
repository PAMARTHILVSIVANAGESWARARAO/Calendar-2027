import { DayDetail, FestivalFilter, FlatFestival, MonthData } from '../types/calendar';

export const CALENDAR_API_URL = 'https://calendar-2027-rest-api-web-scraped.onrender.com/';
export const CALENDAR_YEAR = 2027;

export function makeDateKey(yy: number, mm: number, dd: number): string {
  return `${yy}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
}

export function parseDateKey(dateKey: string): { yy: number; mm: number; dd: number } {
  const [yy, mm, dd] = dateKey.split('-').map(Number);
  return { yy: yy || CALENDAR_YEAR, mm: mm || 1, dd: dd || 1 };
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function getWeekdayIndex(yy: number, mm: number, dd: number): number {
  return new Date(yy, mm - 1, dd).getDay();
}

export function getDaysInMonth(yy: number, mm: number): number {
  return new Date(yy, mm, 0).getDate();
}

export function getFirstDayOfMonth(yy: number, mm: number): number {
  return new Date(yy, mm - 1, 1).getDay();
}

export function getDayOfYear(yy: number, mm: number, dd: number): number {
  const start = new Date(yy, 0, 0);
  const current = new Date(yy, mm - 1, dd);
  const diff = current.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function classifyFestival(nameEn: string): Exclude<FestivalFilter, 'all'> {
  const lower = nameEn.toLowerCase();
  if (lower.includes('ekadashi')) return 'ekadashi';
  if (
    lower.includes('purnima') ||
    lower.includes('amavasya') ||
    lower.includes('chandra') ||
    lower.includes('moonrise') ||
    lower.includes('pradosh') ||
    lower.includes('chaturthi') ||
    lower.includes('shashthi') ||
    lower.includes('shashti') ||
    lower.includes('shivaratri')
  ) {
    return 'moon';
  }
  if (
    lower.includes('sankranti') ||
    lower.includes('ugadi') ||
    lower.includes('deepavali') ||
    lower.includes('diwali') ||
    lower.includes('holi') ||
    lower.includes('dasara') ||
    lower.includes('vijayadashami') ||
    lower.includes('navami') ||
    lower.includes('vinayaka') ||
    lower.includes('christmas') ||
    lower.includes('eid') ||
    lower.includes('muharram') ||
    lower.includes('raksha') ||
    lower.includes('janmashtami') ||
    lower.includes('hanuman') ||
    lower.includes('onam') ||
    lower.includes('bonalu') ||
    lower.includes('bathukamma') ||
    lower.includes('bhogi') ||
    lower.includes('kanuma') ||
    lower.includes('varalakshmi') ||
    lower.includes('easter') ||
    lower.includes('good friday') ||
    lower.includes('new year') ||
    lower.includes('maha shivaratri') ||
    lower.includes('akshaya') ||
    lower.includes('guru purnima')
  ) {
    return 'major';
  }
  return 'observance';
}

export interface MoonInfo {
  labelEn: string;
  labelTe: string;
  fraction: number; // 0 = new moon, 0.5 = full moon, 1 = back to new
  phaseType: 'new' | 'waxing' | 'full' | 'waning';
}

export function getMoonInfo(astrologyEn: string): MoonInfo {
  const lower = astrologyEn.toLowerCase();
  if (lower.includes('amavasya')) {
    return { labelEn: 'New Moon', labelTe: 'అమావాస్య', fraction: 0, phaseType: 'new' };
  }
  if (lower.includes('purnima')) {
    return { labelEn: 'Full Moon', labelTe: 'పౌర్ణమి', fraction: 0.5, phaseType: 'full' };
  }
  const tithis = [
    'pratipada',
    'dwitiya',
    'tritiya',
    'chaturthi',
    'panchami',
    'shashthi',
    'saptami',
    'ashtami',
    'navami',
    'dashami',
    'ekadashi',
    'dwadashi',
    'trayodashi',
    'chaturdashi',
  ];
  const idx = tithis.findIndex((t) => lower.includes(t));
  const step = idx >= 0 ? idx + 1 : 7;
  if (lower.includes('shukla')) {
    return {
      labelEn: 'Waxing',
      labelTe: 'శుక్ల పక్షం',
      fraction: (step / 15) * 0.5,
      phaseType: 'waxing',
    };
  }
  return {
    labelEn: 'Waning',
    labelTe: 'కృష్ణ పక్షం',
    fraction: 0.5 + (step / 15) * 0.5,
    phaseType: 'waning',
  };
}

export function getAllFestivalsFlat(months: MonthData[]): FlatFestival[] {
  const list: FlatFestival[] = [];
  for (const month of months) {
    for (const day of month.daily_details) {
      const enList = day.festivals.en ?? [];
      const teList = day.festivals.te ?? [];
      for (let i = 0; i < Math.max(enList.length, teList.length); i++) {
        const nameEn = enList[i] ?? teList[i] ?? '';
        const nameTe = teList[i] ?? enList[i] ?? '';
        if (!nameEn && !nameTe) continue;
        list.push({
          dateKey: makeDateKey(day.yy, day.mm, day.dd),
          dd: day.dd,
          mm: day.mm,
          yy: day.yy,
          nameEn,
          nameTe,
          astrologyEn: day.astrology.en,
          astrologyTe: day.astrology.te,
          category: classifyFestival(nameEn),
        });
      }
    }
  }
  return list;
}

export function getDayDetail(months: MonthData[], mm: number, dd: number): DayDetail | undefined {
  const month = months.find((m) => m.id === mm);
  return month?.daily_details.find((d) => d.dd === dd);
}

export function stepDate(
  yy: number,
  mm: number,
  dd: number,
  deltaDays: number
): { yy: number; mm: number; dd: number } {
  const d = new Date(yy, mm - 1, dd);
  d.setDate(d.getDate() + deltaDays);
  if (d.getFullYear() < CALENDAR_YEAR) return { yy: CALENDAR_YEAR, mm: 1, dd: 1 };
  if (d.getFullYear() > CALENDAR_YEAR) return { yy: CALENDAR_YEAR, mm: 12, dd: 31 };
  return { yy: d.getFullYear(), mm: d.getMonth() + 1, dd: d.getDate() };
}

export function daysBetween(aKey: string, bKey: string): number {
  const a = parseDateKey(aKey);
  const b = parseDateKey(bKey);
  const d1 = new Date(a.yy, a.mm - 1, a.dd).getTime();
  const d2 = new Date(b.yy, b.mm - 1, b.dd).getTime();
  return Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
}

export function isTodayIn2027(): boolean {
  return new Date().getFullYear() === CALENDAR_YEAR;
}

export function getDefault2027Date(): { yy: number; mm: number; dd: number } {
  const now = new Date();
  if (now.getFullYear() === CALENDAR_YEAR) {
    return { yy: CALENDAR_YEAR, mm: now.getMonth() + 1, dd: now.getDate() };
  }
  // Until 2027 arrives, default to January 1, 2027
  return { yy: CALENDAR_YEAR, mm: 1, dd: 1 };
}
