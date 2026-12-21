import { AccentTheme, DayDetail, Language, PersonalEvent, ThemeMode } from '../types/calendar';
import { getAccentHex, MONTH_NAMES, WEEKDAYS_FULL } from './themes';
import { getWeekdayIndex, pad2 } from './calendarUtils';

function escapeIcsText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

function formatIcsDate(yy: number, mm: number, dd: number): string {
  return `${yy}${pad2(mm)}${pad2(dd)}`;
}

export function downloadIcsFile(
  filename: string,
  items: Array<{ yy: number; mm: number; dd: number; title: string; description?: string }>
): void {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Daymark//2027 Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  items.forEach((item, index) => {
    const start = formatIcsDate(item.yy, item.mm, item.dd);
    const next = new Date(item.yy, item.mm - 1, item.dd + 1);
    const end = formatIcsDate(next.getFullYear(), next.getMonth() + 1, next.getDate());
    lines.push(
      'BEGIN:VEVENT',
      `UID:daymark-${start}-${index}@daymark.local`,
      `DTSTAMP:${formatIcsDate(2027, 1, 1)}T000000Z`,
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${escapeIcsText(item.title)}`,
      item.description ? `DESCRIPTION:${escapeIcsText(item.description)}` : '',
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  const blob = new Blob([lines.filter(Boolean).join('\r\n')], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadWidgetPng(options: {
  day: DayDetail;
  lang: Language;
  accent: AccentTheme;
  mode: ThemeMode;
  events: PersonalEvent[];
  userName: string;
}): void {
  const { day, lang, accent, mode, events } = options;
  const width = 920;
  const height = 520;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const accentHex = getAccentHex(accent, mode);
  const isDark = mode === 'dark';
  const rightBg = isDark ? '#151821' : '#ffffff';
  const ink = isDark ? '#f3f4f6' : '#14171f';
  const muted = isDark ? '#9ca3af' : '#64748b';
  const accentText = accent === 'amber' ? '#14171f' : '#ffffff';

  // Background shadow/canvas
  ctx.fillStyle = isDark ? '#0e1015' : '#f1f3f6';
  ctx.fillRect(0, 0, width, height);

  // Rounded card clipping
  const x = 40;
  const y = 40;
  const w = width - 80;
  const h = height - 80;
  const r = 24;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.clip();

  // Left accent block
  const split = x + 310;
  ctx.fillStyle = accentHex;
  ctx.fillRect(x, y, 310, h);

  // Right surface block
  ctx.fillStyle = rightBg;
  ctx.fillRect(split, y, w - 310, h);

  // Left text: big date
  const weekday = WEEKDAYS_FULL[lang][getWeekdayIndex(day.yy, day.mm, day.dd)];
  const monthName = MONTH_NAMES[lang][day.mm - 1];

  ctx.fillStyle = accentText;
  ctx.font = '800 132px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(pad2(day.dd), x + 40, y + 178);

  ctx.font = '600 22px "DM Sans", system-ui, sans-serif';
  ctx.fillText(weekday.toUpperCase(), x + 44, y + 224);

  ctx.globalAlpha = 0.85;
  ctx.font = '500 18px "DM Sans", system-ui, sans-serif';
  ctx.fillText(`${monthName} ${day.yy}`, x + 44, y + 258);
  ctx.fillText(day.astrology[lang], x + 44, y + 292);
  ctx.globalAlpha = 1;

  // Brand footer
  ctx.globalAlpha = 0.72;
  ctx.font = '600 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('DAYMARK 2027', x + 44, y + h - 36);
  ctx.globalAlpha = 1;

  // Right content: festivals & events
  ctx.fillStyle = muted;
  ctx.font = '600 14px "DM Sans", system-ui, sans-serif';
  ctx.fillText(lang === 'te' ? 'పండుగలు & విశేషాలు' : 'FESTIVALS & EVENTS', split + 40, y + 66);

  const items = [
    ...day.festivals[lang],
    ...events.map((e) => e.title),
  ];

  if (items.length === 0) {
    ctx.fillStyle = ink;
    ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(lang === 'te' ? 'ప్రశాంతమైన రోజు' : 'A calm, open day.', split + 40, y + 126);
  } else {
    items.slice(0, 6).forEach((item, idx) => {
      const rowY = y + 122 + idx * 48;
      ctx.fillStyle = accentHex;
      ctx.beginPath();
      ctx.arc(split + 48, rowY - 8, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = ink;
      ctx.font = '600 22px "Plus Jakarta Sans", "Noto Sans Telugu", system-ui, sans-serif';
      const maxChars = 28;
      const label = item.length > maxChars ? item.slice(0, maxChars - 1) + '…' : item;
      ctx.fillText(label, split + 66, rowY);
    });
  }

  ctx.restore();

  // Trigger download
  const link = document.createElement('a');
  link.download = `daymark-${day.yy}-${pad2(day.mm)}-${pad2(day.dd)}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function buildWidgetEmbedCode(options: {
  day: DayDetail;
  lang: Language;
  accent: AccentTheme;
  mode: ThemeMode;
}): string {
  const { day, lang, accent, mode } = options;
  const accentHex = getAccentHex(accent, mode);
  const bg = mode === 'dark' ? '#151821' : '#ffffff';
  const fg = mode === 'dark' ? '#f3f4f6' : '#14171f';
  const weekday = WEEKDAYS_FULL[lang][getWeekdayIndex(day.yy, day.mm, day.dd)];
  const monthName = MONTH_NAMES[lang][day.mm - 1];
  const primaryFest = day.festivals[lang][0] ?? day.astrology[lang];

  return `<div style="display:flex;width:320px;border-radius:16px;overflow:hidden;font-family:system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,0.08);background:${bg};color:${fg};">
  <div style="background:${accentHex};color:#fff;padding:20px;min-width:110px;text-align:center;">
    <div style="font-size:40px;font-weight:800;line-height:1;">${pad2(day.dd)}</div>
    <div style="font-size:11px;letter-spacing:0.08em;margin-top:6px;opacity:0.9;">${weekday.slice(0, 3).toUpperCase()}</div>
  </div>
  <div style="padding:16px 18px;display:flex;flex-direction:column;justify-content:center;">
    <div style="font-size:12px;opacity:0.65;">${monthName} ${day.yy}</div>
    <div style="font-size:15px;font-weight:700;margin-top:4px;">${primaryFest}</div>
    <div style="font-size:12px;opacity:0.75;margin-top:2px;">${day.astrology[lang]}</div>
  </div>
</div>`;
}

export function getMonthImageFilename(monthNameEn: string, year = 2027): string {
  const safeMonth = monthNameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return `daymark-${year}-${safeMonth}-calendar.webp`;
}

export async function downloadCalendarImage(
  imageUrl: string,
  monthNameEn: string,
  year = 2027
): Promise<'downloaded' | 'fallback'> {
  if (!imageUrl) return 'fallback';
  const filename = getMonthImageFilename(monthNameEn, year);

  try {
    const response = await fetch(imageUrl, { mode: 'cors' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    return 'downloaded';
  } catch {
    return 'fallback';
  }
}

