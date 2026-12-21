import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  AccentTheme,
  DayDetail,
  FlatFestival,
  Language,
  PersonalEvent,
} from '../types/calendar';
import {
  daysBetween,
  getDayOfYear,
  getMoonInfo,
  getWeekdayIndex,
  makeDateKey,
  pad2,
} from '../utils/calendarUtils';
import { MONTH_NAMES, WEEKDAYS_FULL } from '../utils/themes';
import { MoonPhaseIcon } from './MoonPhaseIcon';

interface DayFocusPanelProps {
  day: DayDetail;
  lang: Language;
  accent: AccentTheme;
  userName: string;
  onEditName: () => void;
  isFavorite: boolean;
  onToggleFavorite: (dateKey: string) => void;
  dayEvents: PersonalEvent[];
  onAddEvent: (dateKey: string, title: string, time?: string) => void;
  onRemoveEvent: (id: string) => void;
  onStepDay: (delta: number) => void;
  nextMajorFestival: FlatFestival | null;
  onSelectDate: (mm: number, dd: number) => void;
}

export const DayFocusPanel: React.FC<DayFocusPanelProps> = ({
  day,
  lang,
  accent,
  userName,
  onEditName,
  isFavorite,
  onToggleFavorite,
  dayEvents,
  onAddEvent,
  onRemoveEvent,
  onStepDay,
  nextMajorFestival,
  onSelectDate,
}) => {
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventTime, setNewEventTime] = useState('');
  const [showTimeInput, setShowTimeInput] = useState(false);

  const dateKey = makeDateKey(day.yy, day.mm, day.dd);
  const weekday = WEEKDAYS_FULL[lang][getWeekdayIndex(day.yy, day.mm, day.dd)];
  const monthName = MONTH_NAMES[lang][day.mm - 1];
  const dayOfYear = getDayOfYear(day.yy, day.mm, day.dd);
  const moonInfo = getMoonInfo(day.astrology.en);
  const festivals = day.festivals[lang] ?? [];

  const accentInk = accent === 'amber' ? '#14171f' : '#ffffff';
  const subtleOverlay =
    accent === 'amber' ? 'rgba(20, 23, 31, 0.12)' : 'rgba(255, 255, 255, 0.16)';
  const subtleBorder =
    accent === 'amber' ? 'rgba(20, 23, 31, 0.25)' : 'rgba(255, 255, 255, 0.32)';

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;
    onAddEvent(dateKey, newEventTitle, newEventTime);
    setNewEventTitle('');
    setNewEventTime('');
    setShowTimeInput(false);
  };

  const daysUntilNext = nextMajorFestival
    ? daysBetween(dateKey, nextMajorFestival.dateKey)
    : null;

  return (
    <aside
      className="flex h-full flex-col justify-between p-6 sm:p-7 transition-colors duration-200 dm-scroll lg:overflow-y-auto"
      style={{
        backgroundColor: 'var(--dm-accent)',
        color: accentInk,
      }}
      aria-label={lang === 'te' ? 'ప్రస్తుత రోజు వివరాలు' : 'Current day details'}
    >
      <div>
        {/* Top Greeting & Favorite Toggle */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onEditName}
            title={lang === 'te' ? 'పేరు మార్చండి' : 'Update name'}
            className="group inline-flex min-w-0 items-center gap-1.5 text-left text-xs font-semibold opacity-90 hover:opacity-100 cursor-pointer"
          >
            <span className="truncate max-w-[160px]">
              {lang === 'te' ? `నమస్కారం, ${userName}` : `Hi, ${userName}`}
            </span>
            <Pencil className="h-3 w-3 shrink-0 opacity-70 group-hover:opacity-100" />
          </button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => onToggleFavorite(dateKey)}
            aria-label={
              isFavorite
                ? lang === 'te'
                  ? 'ఇష్టమైన వాటి నుండి తీసివేయండి'
                  : 'Remove from favorites'
                : lang === 'te'
                ? 'ఇష్టమైన రోజుగా సేవ్ చేయండి'
                : 'Save as favorite day'
            }
            aria-pressed={isFavorite}
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold cursor-pointer shrink-0 transition-colors"
            style={{
              backgroundColor: isFavorite ? accentInk : subtleOverlay,
              color: isFavorite ? 'var(--dm-accent)' : accentInk,
            }}
          >
            <motion.span
              key={isFavorite ? 'fav-on' : 'fav-off'}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 520, damping: 18 }}
              className="inline-flex"
            >
              <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
            </motion.span>
            <span className="whitespace-nowrap">
              {isFavorite
                ? lang === 'te'
                  ? 'ఇష్టం'
                  : 'Saved'
                : lang === 'te'
                ? 'సేవ్'
                : 'Favorite'}
            </span>
          </motion.button>
        </div>

        {/* Hero Date Display — Directly inspired by the reference image */}
        <div className="mt-8 flex items-start justify-between gap-2">
          <div className="overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={dateKey}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="font-display text-7xl sm:text-8xl font-extrabold leading-none tracking-tight tabular-nums">
                  {pad2(day.dd)}
                </div>
                <div className="mt-3 text-sm font-bold tracking-[0.14em] uppercase opacity-95">
                  {weekday}
                </div>
                <div className="mt-1 text-sm font-medium opacity-85">
                  {monthName} {day.yy} · {lang === 'te' ? `రోజు ${dayOfYear}/365` : `Day ${dayOfYear}/365`}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-2 flex flex-col gap-1 no-print">
            <button
              type="button"
              onClick={() => onStepDay(-1)}
              disabled={day.mm === 1 && day.dd === 1}
              aria-label="Previous day"
              className="flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              style={{ backgroundColor: subtleOverlay }}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onStepDay(1)}
              disabled={day.mm === 12 && day.dd === 31}
              aria-label="Next day"
              className="flex h-8 w-8 items-center justify-center rounded-full transition-colors disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              style={{ backgroundColor: subtleOverlay }}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Tithi & Moon Phase */}
        <div
          className="mt-6 flex items-center gap-3 rounded-xl p-3"
          style={{ backgroundColor: subtleOverlay }}
        >
          <MoonPhaseIcon astrologyEn={day.astrology.en} size={22} className="shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-semibold opacity-75">
              {lang === 'te' ? moonInfo.labelTe : moonInfo.labelEn}
            </div>
            <div className="truncate text-sm font-bold">{day.astrology[lang]}</div>
          </div>
        </div>

        {/* Current Festivals & Events List */}
        <div className="mt-7">
          <h3 className="text-xs font-bold tracking-wider uppercase opacity-80">
            {lang === 'te' ? 'నేటి పండుగలు & ఈవెంట్లు' : 'Current Events'}
          </h3>

          {festivals.length === 0 && dayEvents.length === 0 ? (
            <p className="mt-2.5 text-sm italic opacity-80">
              {lang === 'te'
                ? 'ఈ రోజు పండుగలు లేవు. కింద మీ ఈవెంట్ జోడించండి.'
                : 'No festivals scheduled. Add a personal event below.'}
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              <AnimatePresence initial={false}>
                {festivals.map((fest, idx) => (
                  <motion.li
                    key={`${dateKey}-${fest}-${idx}`}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 6 }}
                    transition={{ duration: 0.16, delay: idx * 0.03 }}
                    className="flex items-start gap-2 text-sm font-medium leading-snug"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-80" />
                    <span>{fest}</span>
                  </motion.li>
                ))}
                {dayEvents.map((ev) => (
                  <motion.li
                    key={ev.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                    className="group flex items-start justify-between gap-2 rounded-lg px-2.5 py-1.5 text-sm"
                    style={{ backgroundColor: subtleOverlay }}
                  >
                    <div className="min-w-0">
                      <span className="font-semibold break-words">{ev.title}</span>
                      {ev.time && (
                        <span className="ml-2 text-xs tabular-nums opacity-80">{ev.time}</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveEvent(ev.id)}
                      aria-label={`Delete event ${ev.title}`}
                      className="shrink-0 opacity-70 hover:opacity-100 cursor-pointer no-print"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>
      </div>

      {/* Bottom section: Inline Create an Event + Next Major Festival Countdown */}
      <div className="mt-8 space-y-5 no-print">
        <form onSubmit={handleAdd}>
          <div
            className="flex items-center gap-2 pb-2"
            style={{ borderBottom: `1.5px solid ${subtleBorder}` }}
          >
            <input
              type="text"
              value={newEventTitle}
              onChange={(e) => setNewEventTitle(e.target.value)}
              onFocus={() => setShowTimeInput(true)}
              placeholder={lang === 'te' ? 'కొత్త ఈవెంట్ జోడించండి...' : 'Create an Event'}
              maxLength={80}
              className="w-full bg-transparent text-sm font-medium placeholder:opacity-75 focus:outline-none"
              style={{ color: accentInk }}
            />
            <button
              type="submit"
              aria-label={lang === 'te' ? 'ఈవెంట్ జోడించండి' : 'Add event'}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-transform hover:scale-105 cursor-pointer"
              style={{ borderColor: accentInk }}
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          {showTimeInput && (
            <div className="mt-2 flex items-center justify-between gap-2">
              <input
                type="time"
                value={newEventTime}
                onChange={(e) => setNewEventTime(e.target.value)}
                aria-label="Event time (optional)"
                className="rounded-md px-2 py-1 text-xs focus:outline-none"
                style={{ backgroundColor: subtleOverlay, color: accentInk }}
              />
              <span className="text-[11px] opacity-75">
                {lang === 'te' ? 'సమయం (ఐచ్ఛికం)' : 'Optional time'}
              </span>
            </div>
          )}
        </form>

        {nextMajorFestival && daysUntilNext !== null && daysUntilNext > 0 && (
          <button
            type="button"
            onClick={() => onSelectDate(nextMajorFestival.mm, nextMajorFestival.dd)}
            className="w-full rounded-xl p-3 text-left transition-opacity hover:opacity-95 cursor-pointer"
            style={{ backgroundColor: subtleOverlay }}
          >
            <div className="flex items-center justify-between text-[11px] font-semibold opacity-80">
              <span>{lang === 'te' ? 'తదుపరి ప్రధాన పండుగ' : 'Next Major Festival'}</span>
              <span className="tabular-nums">
                {lang === 'te' ? `${daysUntilNext} రోజులు` : `in ${daysUntilNext}d`}
              </span>
            </div>
            <div className="mt-1 truncate text-sm font-bold">
              {lang === 'te' ? nextMajorFestival.nameTe : nextMajorFestival.nameEn}
            </div>
            <div className="mt-0.5 text-[11px] tabular-nums opacity-80">
              {MONTH_NAMES[lang][nextMajorFestival.mm - 1]} {pad2(nextMajorFestival.dd)}
            </div>
          </button>
        )}
      </div>
    </aside>
  );
};
