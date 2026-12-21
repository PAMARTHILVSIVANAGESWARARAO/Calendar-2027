import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Grid3X3, Image as ImageIcon, LayoutGrid, RefreshCw } from 'lucide-react';
import {
  AccentTheme,
  CalendarLayoutMode,
  Language,
  MonthData,
} from '../types/calendar';
import {
  getDaysInMonth,
  getFirstDayOfMonth,
  makeDateKey,
  pad2,
} from '../utils/calendarUtils';
import { MONTH_NAMES, MONTH_SHORT, WEEKDAYS_SHORT } from '../utils/themes';

interface CalendarGridPanelProps {
  months: MonthData[];
  selectedMonth: number;
  selectedDay: number;
  onSelectDate: (mm: number, dd: number) => void;
  onSelectMonth: (mm: number) => void;
  layoutMode: CalendarLayoutMode;
  onChangeLayoutMode: (mode: CalendarLayoutMode) => void;
  lang: Language;
  accent: AccentTheme;
  favorites: string[];
  eventDates: Set<string>;
  isSyncing: boolean;
  onSync: () => void;
  lastSyncedAt: string | null;
  onJumpToday: () => void;
  isRealToday2027: boolean;
  onOpenMonthImage: (monthId: number) => void;
}

export const CalendarGridPanel: React.FC<CalendarGridPanelProps> = ({
  months,
  selectedMonth,
  selectedDay,
  onSelectDate,
  onSelectMonth,
  layoutMode,
  onChangeLayoutMode,
  lang,
  accent,
  favorites,
  eventDates,
  isSyncing,
  onSync,
  lastSyncedAt,
  onJumpToday,
  isRealToday2027,
  onOpenMonthImage,
}) => {
  const accentInk = accent === 'amber' ? '#14171f' : '#ffffff';
  const monthData = months.find((m) => m.id === selectedMonth) ?? months[0];
  const totalDays = monthData?.total_days ?? getDaysInMonth(2027, selectedMonth);
  const firstWeekday = getFirstDayOfMonth(2027, selectedMonth);
  const prevMonthDays = selectedMonth === 1 ? 31 : getDaysInMonth(2027, selectedMonth - 1);

  const favoriteSet = new Set(favorites);

  // Build 42-slot calendar grid (or 35 if fits in 5 rows)
  const leadingDays = Array.from({ length: firstWeekday }, (_, i) => ({
    dd: prevMonthDays - firstWeekday + 1 + i,
    type: 'prev' as const,
  }));
  const currentDays = Array.from({ length: totalDays }, (_, i) => ({
    dd: i + 1,
    type: 'curr' as const,
  }));
  const totalCells = leadingDays.length + currentDays.length;
  const trailingCount = totalCells <= 35 ? 35 - totalCells : 42 - totalCells;
  const trailingDays = Array.from({ length: trailingCount }, (_, i) => ({
    dd: i + 1,
    type: 'next' as const,
  }));
  const cells = [...leadingDays, ...currentDays, ...trailingDays];

  const handleStepMonth = (delta: number) => {
    const next = selectedMonth + delta;
    if (next < 1) onSelectMonth(12);
    else if (next > 12) onSelectMonth(1);
    else onSelectMonth(next);
  };

  return (
    <section
      className="flex h-full flex-col bg-[var(--dm-surface)] p-5 sm:p-7 dm-scroll lg:overflow-y-auto"
      aria-label={lang === 'te' ? '2027 క్యాలెండర్ గ్రిడ్' : '2027 calendar grid'}
    >
      {/* Top Year Header & View Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleStepMonth(-1)}
            aria-label="Previous month"
            className="btn btn-ghost btn-sm btn-circle text-[var(--dm-text-muted)] hover:text-[var(--dm-text)] no-print"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="font-display text-2xl font-extrabold tracking-tight text-[var(--dm-text)] tabular-nums">
            {layoutMode === 'month' ? MONTH_NAMES[lang][selectedMonth - 1] : lang === 'te' ? 'పూర్తి సంవత్సరం' : 'Full Year'}{' '}
            <span className="font-bold text-[var(--dm-text-subtle)]">2027</span>
          </div>
          <button
            type="button"
            onClick={() => handleStepMonth(1)}
            aria-label="Next month"
            className="btn btn-ghost btn-sm btn-circle text-[var(--dm-text-muted)] hover:text-[var(--dm-text)] no-print"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={onJumpToday}
            title={
              isRealToday2027
                ? lang === 'te'
                  ? 'ఈ రోజుకు వెళ్ళండి (T)'
                  : 'Jump to today (T)'
                : lang === 'te'
                ? 'జనవరి 01, 2027 కు వెళ్ళండి (T)'
                : 'Jump to Jan 01, 2027 (T)'
            }
            className="inline-flex h-8 items-center rounded-lg border border-[var(--dm-border)] px-2.5 text-xs font-semibold text-[var(--dm-text)] hover:bg-[var(--dm-surface-muted)] transition-colors cursor-pointer whitespace-nowrap"
          >
            {isRealToday2027
              ? lang === 'te'
                ? 'ఈరోజు'
                : 'Today'
              : lang === 'te'
              ? 'జన 01'
              : 'Jan 01'}
          </button>

          <button
            type="button"
            onClick={() => onOpenMonthImage(selectedMonth)}
            title={
              lang === 'te'
                ? `${MONTH_NAMES.te[selectedMonth - 1]} పూర్తి క్యాలెండర్ చిత్రం (.webp)`
                : `View ${MONTH_NAMES.en[selectedMonth - 1]} full calendar sheet (.webp)`
            }
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--dm-border)] px-2.5 text-xs font-medium text-[var(--dm-text-muted)] hover:bg-[var(--dm-surface-muted)] hover:text-[var(--dm-text)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ImageIcon className="h-3.5 w-3.5" style={{ color: 'var(--dm-accent)' }} />
            <span className="hidden sm:inline whitespace-nowrap">
              {lang === 'te' ? 'చిత్రం' : 'Sheet'}
            </span>
          </button>

          <button
            type="button"
            onClick={onSync}
            disabled={isSyncing}
            title={
              lastSyncedAt
                ? `Last synced at ${lastSyncedAt}`
                : 'Refresh live data from 2027 API'
            }
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--dm-border)] px-2.5 text-xs font-medium text-[var(--dm-text-muted)] hover:bg-[var(--dm-surface-muted)] hover:text-[var(--dm-text)] transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline whitespace-nowrap">
              {isSyncing
                ? lang === 'te'
                  ? 'సింక్ అవుతోంది...'
                  : 'Syncing...'
                : lang === 'te'
                ? 'API రిఫ్రెష్'
                : 'Sync API'}
            </span>
          </button>

          <div
            className="inline-flex items-center rounded-lg border border-[var(--dm-border)] bg-[var(--dm-surface-muted)] p-0.5"
            role="group"
            aria-label="Calendar view mode"
          >
            <button
              type="button"
              onClick={() => onChangeLayoutMode('month')}
              className={`inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                layoutMode === 'month'
                  ? 'bg-[var(--dm-surface)] text-[var(--dm-text)] shadow-xs'
                  : 'text-[var(--dm-text-muted)] hover:text-[var(--dm-text)]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>{lang === 'te' ? 'నెల' : 'Month'}</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeLayoutMode('year')}
              className={`inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                layoutMode === 'year'
                  ? 'bg-[var(--dm-surface)] text-[var(--dm-text)] shadow-xs'
                  : 'text-[var(--dm-text-muted)] hover:text-[var(--dm-text)]'
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
              <span>{lang === 'te' ? 'సంవత్సరం' : 'Year'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal 12-Month Strip — Matching the minimalist reference image */}
      <div
        className="mt-5 flex items-center gap-1 overflow-x-auto border-b border-[var(--dm-border)] pb-3 dm-scroll"
        role="tablist"
        aria-label="Select month"
      >
        {MONTH_SHORT[lang].map((label, idx) => {
          const mm = idx + 1;
          const isActive = mm === selectedMonth;
          return (
            <button
              key={mm}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                onSelectMonth(mm);
                if (layoutMode === 'year') onChangeLayoutMode('month');
              }}
              className={`shrink-0 rounded-md px-2.5 py-1.5 text-xs transition-colors cursor-pointer whitespace-nowrap ${
                isActive && layoutMode === 'month'
                  ? 'font-extrabold text-[var(--dm-text)] bg-[var(--dm-surface-muted)]'
                  : 'font-medium text-[var(--dm-text-subtle)] hover:text-[var(--dm-text)]'
              }`}
              style={
                isActive && layoutMode === 'month'
                  ? { color: 'var(--dm-accent)' }
                  : undefined
              }
            >
              {label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {layoutMode === 'month' ? (
          /* Single Month Minimalist View */
          <motion.div
            key={`month-${selectedMonth}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 flex flex-1 flex-col"
          >
          {/* Weekday Row */}
          <div className="grid grid-cols-7 text-center text-[11px] font-bold tracking-wider text-[var(--dm-text-muted)]">
            {WEEKDAYS_SHORT[lang].map((w, idx) => (
              <div
                key={w}
                className="py-2"
                style={idx === 0 ? { color: 'var(--dm-accent)' } : undefined}
              >
                {w}
              </div>
            ))}
          </div>

          {/* Dates Grid */}
          <div className="mt-2 grid flex-1 grid-cols-7 gap-y-2 sm:gap-y-3">
            {cells.map((cell, idx) => {
              if (cell.type !== 'curr') {
                return (
                  <div
                    key={`${cell.type}-${cell.dd}-${idx}`}
                    className="flex min-h-[52px] sm:min-h-[64px] items-start justify-center pt-2 text-sm font-medium tabular-nums text-[var(--dm-text-subtle)]/40"
                  >
                    {pad2(cell.dd)}
                  </div>
                );
              }

              const detail = monthData?.daily_details.find((d) => d.dd === cell.dd);
              const dateKey = makeDateKey(2027, selectedMonth, cell.dd);
              const isSelected = cell.dd === selectedDay;
              const isSunday = idx % 7 === 0;
              const hasFestival = (detail?.festivals.en.length ?? 0) > 0;
              const isFav = favoriteSet.has(dateKey);
              const hasNote = eventDates.has(dateKey);
              const astroLower = (detail?.astrology.en ?? '').toLowerCase();
              const isPurnima = astroLower.includes('purnima');
              const isAmavasya = astroLower.includes('amavasya');

              const firstFestTitle = detail?.festivals[lang]?.[0] ?? '';

              return (
                <button
                  key={`curr-${cell.dd}`}
                  type="button"
                  onClick={() => onSelectDate(selectedMonth, cell.dd)}
                  title={
                    firstFestTitle
                      ? `${pad2(cell.dd)} ${MONTH_SHORT[lang][selectedMonth - 1]} — ${firstFestTitle}`
                      : detail?.astrology[lang]
                  }
                  className={`group relative flex min-h-[52px] sm:min-h-[64px] flex-col items-center justify-start rounded-xl px-1 pt-2 pb-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    isSelected ? '' : 'hover:bg-[var(--dm-surface-muted)]'
                  }`}
                >
                  <div className="relative">
                    {isSelected && (
                      <motion.span
                        layoutId="activeDateCircle"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                        className="absolute inset-0 rounded-full shadow-sm"
                        style={{ backgroundColor: 'var(--dm-accent)' }}
                      />
                    )}
                    <span
                      className={`relative z-10 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-sm sm:text-[15px] font-semibold tabular-nums transition-colors duration-150 ${
                        isSelected
                          ? 'font-bold'
                          : isSunday
                          ? 'text-[var(--dm-accent)]'
                          : 'text-[var(--dm-text)]'
                      }`}
                      style={isSelected ? { color: accentInk } : undefined}
                    >
                      {pad2(cell.dd)}
                    </span>

                    {/* Clean dot indicators matching reference image aesthetics */}
                    {hasFestival && !isSelected && (
                      <span
                        aria-label="Festival day"
                        className="absolute -right-0.5 top-0 h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: 'var(--dm-dot-festival)' }}
                      />
                    )}
                    {isFav && (
                      <span
                        aria-label="Favorite day"
                        className="absolute -left-0.5 top-0 h-2 w-2 rounded-full ring-2 ring-[var(--dm-surface)]"
                        style={{
                          backgroundColor: isSelected ? accentInk : 'var(--dm-accent)',
                        }}
                      />
                    )}
                  </div>

                  {/* Subtle micro label on larger screens for festivals/notes/moon phase */}
                  <div className="mt-1 hidden w-full items-center justify-center gap-1 sm:flex">
                    {isPurnima && (
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-400" title="Purnima" />
                    )}
                    {isAmavasya && (
                      <span
                        className="h-1.5 w-1.5 rounded-full border border-[var(--dm-text-muted)]"
                        title="Amavasya"
                      />
                    )}
                    {hasNote && (
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: 'var(--dm-dot-note)' }}
                        title="Personal event"
                      />
                    )}
                  </div>

                  {firstFestTitle && (
                    <span className="mt-0.5 hidden max-w-full truncate px-1 text-[10px] font-medium text-[var(--dm-text-muted)] xl:block">
                      {firstFestTitle}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Minimalist Legend Footer */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--dm-border)] pt-4 text-xs text-[var(--dm-text-muted)]">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--dm-dot-festival)' }}
                />
                {lang === 'te' ? 'పండుగ' : 'Festival'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--dm-accent)' }}
                />
                {lang === 'te' ? 'ఇష్టమైనది' : 'Favorite'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--dm-dot-note)' }}
                />
                {lang === 'te' ? 'మీ ఈవెంట్' : 'Note'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                {lang === 'te' ? 'పౌర్ణమి' : 'Purnima'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full border border-[var(--dm-text-muted)]" />
                {lang === 'te' ? 'అమావాస్య' : 'Amavasya'}
              </span>
            </div>
            <div className="hidden text-[11px] text-[var(--dm-text-subtle)] sm:block">
              {lang === 'te'
                ? 'కీలు: ←/→ తేదీ · T ఈరోజు · F ఫేవరెట్ · Y సంవత్సరం'
                : 'Keys: ←/→ date · T today · F favorite · Y year view'}
            </div>
          </div>
          </motion.div>
        ) : (
          /* Full Year 12-Month Minimalist Overview */
          <motion.div
            key="year-overview"
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
          >
            {months.map((m) => {
            const mFirst = getFirstDayOfMonth(2027, m.id);
            const isCurrentMonth = m.id === selectedMonth;
            return (
              <div
                key={m.id}
                className={`rounded-xl border p-3.5 transition-colors ${
                  isCurrentMonth
                    ? 'border-[var(--dm-accent)] bg-[var(--dm-surface-muted)]/60'
                    : 'border-[var(--dm-border)] bg-[var(--dm-surface)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectMonth(m.id);
                      onChangeLayoutMode('month');
                    }}
                    className="font-display text-sm font-bold text-[var(--dm-text)] hover:underline cursor-pointer"
                    style={isCurrentMonth ? { color: 'var(--dm-accent)' } : undefined}
                  >
                    {MONTH_NAMES[lang][m.id - 1]}
                  </button>
                  <span className="text-[11px] tabular-nums text-[var(--dm-text-subtle)]">
                    {m.daily_details.filter((d) => d.festivals.en.length > 0).length}{' '}
                    {lang === 'te' ? 'పండుగలు' : 'events'}
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-7 text-center text-[9px] font-semibold text-[var(--dm-text-subtle)]">
                  {WEEKDAYS_SHORT[lang].map((w) => (
                    <div key={w} className="py-0.5">
                      {w.slice(0, 1)}
                    </div>
                  ))}
                </div>

                <div className="mt-1 grid grid-cols-7 gap-y-0.5 text-center text-[11px] tabular-nums">
                  {Array.from({ length: mFirst }).map((_, i) => (
                    <div key={`b-${i}`} />
                  ))}
                  {m.daily_details.map((d) => {
                    const key = makeDateKey(2027, m.id, d.dd);
                    const active = m.id === selectedMonth && d.dd === selectedDay;
                    const isFest = d.festivals.en.length > 0;
                    const isFav = favoriteSet.has(key);
                    return (
                      <button
                        key={d.dd}
                        type="button"
                        onClick={() => {
                          onSelectDate(m.id, d.dd);
                          onChangeLayoutMode('month');
                        }}
                        title={d.festivals[lang][0] ?? d.astrology[lang]}
                        className={`relative mx-auto flex h-6 w-6 items-center justify-center rounded-full transition-colors cursor-pointer ${
                          active
                            ? 'font-bold'
                            : isFest
                            ? 'font-semibold text-[var(--dm-text)] hover:bg-[var(--dm-surface-muted)]'
                            : 'text-[var(--dm-text-muted)] hover:bg-[var(--dm-surface-muted)]'
                        }`}
                        style={
                          active
                            ? { backgroundColor: 'var(--dm-accent)', color: accentInk }
                            : undefined
                        }
                      >
                        {d.dd}
                        {isFest && !active && (
                          <span
                            className="absolute bottom-0 h-1 w-1 rounded-full"
                            style={{ backgroundColor: 'var(--dm-dot-festival)' }}
                          />
                        )}
                        {isFav && !active && (
                          <span
                            className="absolute right-0 top-0 h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: 'var(--dm-accent)' }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
