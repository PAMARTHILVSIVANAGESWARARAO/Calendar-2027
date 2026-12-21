import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, X } from 'lucide-react';
import { AccentTheme, DayDetail, Language } from '../types/calendar';
import { getWeekdayIndex, makeDateKey, pad2 } from '../utils/calendarUtils';
import { MONTH_SHORT, WEEKDAYS_FULL } from '../utils/themes';
import { MoonPhaseIcon } from './MoonPhaseIcon';

interface FloatingWidgetProps {
  day: DayDetail;
  lang: Language;
  accent: AccentTheme;
  isFavorite: boolean;
  onToggleFavorite: (dateKey: string) => void;
  onStepDay: (delta: number) => void;
  onClose: () => void;
}

export const FloatingWidget: React.FC<FloatingWidgetProps> = ({
  day,
  lang,
  accent,
  isFavorite,
  onToggleFavorite,
  onStepDay,
  onClose,
}) => {
  const dateKey = makeDateKey(day.yy, day.mm, day.dd);
  const accentInk = accent === 'amber' ? '#14171f' : '#ffffff';
  const primaryFestival = day.festivals[lang][0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      className="fixed bottom-4 right-4 z-50 w-72 overflow-hidden rounded-2xl border border-[var(--dm-border)] bg-[var(--dm-surface)] shadow-2xl no-print"
      role="region"
      aria-label="Floating Daymark mini widget"
    >
      <div className="flex">
        <div
          className="flex w-24 shrink-0 flex-col items-center justify-center overflow-hidden p-3 text-center"
          style={{ backgroundColor: 'var(--dm-accent)', color: accentInk }}
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={dateKey}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-3xl font-extrabold leading-none tabular-nums"
            >
              {pad2(day.dd)}
            </motion.span>
          </AnimatePresence>
          <span className="mt-1 text-[10px] font-bold uppercase tracking-wider opacity-90">
            {WEEKDAYS_FULL[lang][getWeekdayIndex(day.yy, day.mm, day.dd)].slice(0, 3)}
          </span>
          <span className="mt-0.5 text-[10px] opacity-80">
            {MONTH_SHORT[lang][day.mm - 1]}
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-[var(--dm-text)]">
                {primaryFestival ?? day.astrology[lang]}
              </div>
              <div className="mt-0.5 flex items-center gap-1 text-[11px] text-[var(--dm-text-muted)]">
                <MoonPhaseIcon astrologyEn={day.astrology.en} size={12} />
                <span className="truncate">{day.astrology[lang]}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close mini widget"
              className="text-[var(--dm-text-subtle)] hover:text-[var(--dm-text)] cursor-pointer shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-[var(--dm-border)] pt-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onStepDay(-1)}
                aria-label="Previous day"
                className="rounded p-1 text-[var(--dm-text-muted)] hover:bg-[var(--dm-surface-muted)] cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onStepDay(1)}
                aria-label="Next day"
                className="rounded p-1 text-[var(--dm-text-muted)] hover:bg-[var(--dm-surface-muted)] cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onToggleFavorite(dateKey)}
              aria-label="Toggle favorite"
              className="rounded p-1 hover:bg-[var(--dm-surface-muted)] cursor-pointer"
              style={isFavorite ? { color: 'var(--dm-accent)' } : { color: 'var(--dm-text-muted)' }}
            >
              <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
