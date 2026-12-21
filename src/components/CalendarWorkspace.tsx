import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Calendar, Home, LogOut, Palette } from 'lucide-react';
import {
  AccentTheme,
  CalendarLayoutMode,
  Language,
  MonthData,
  PersonalEvent,
  RightPanelTab,
  ThemeMode,
} from '../types/calendar';
import {
  getAllFestivalsFlat,
  getDayDetail,
  getDefault2027Date,
  isTodayIn2027,
  makeDateKey,
  stepDate,
} from '../utils/calendarUtils';
import { ThemeControls } from './ThemeControls';
import { DayFocusPanel } from './DayFocusPanel';
import { CalendarGridPanel } from './CalendarGridPanel';
import { MonthInsightsPanel } from './MonthInsightsPanel';
import { FloatingWidget } from './FloatingWidget';
import { MonthImageModal } from './MonthImageModal';

type MobilePane = 'day' | 'calendar' | 'festivals';

interface CalendarWorkspaceProps {
  months: MonthData[];
  userName: string;
  onEditName: () => void;
  onGoHome: () => void;
  onSignOut: () => void;
  favorites: string[];
  onToggleFavorite: (dateKey: string) => void;
  events: PersonalEvent[];
  onAddEvent: (dateKey: string, title: string, time?: string) => void;
  onRemoveEvent: (id: string) => void;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  themeMode: ThemeMode;
  onToggleMode: () => void;
  accent: AccentTheme;
  onSelectAccent: (accent: AccentTheme) => void;
  isSyncing: boolean;
  syncMessage: string | null;
  lastSyncedAt: string | null;
  onSync: () => void;
  onClearSyncMessage: () => void;
}

export const CalendarWorkspace: React.FC<CalendarWorkspaceProps> = ({
  months,
  userName,
  onEditName,
  onGoHome,
  onSignOut,
  favorites,
  onToggleFavorite,
  events,
  onAddEvent,
  onRemoveEvent,
  lang,
  onChangeLang,
  themeMode,
  onToggleMode,
  accent,
  onSelectAccent,
  isSyncing,
  syncMessage,
  lastSyncedAt,
  onSync,
  onClearSyncMessage,
}) => {
  const [defaultDate, setDefaultDate] = useState(() => getDefault2027Date());
  const [selectedMonth, setSelectedMonth] = useState(defaultDate.mm);
  const [selectedDay, setSelectedDay] = useState(defaultDate.dd);
  const isRealToday2027 = isTodayIn2027();
  const [layoutMode, setLayoutMode] = useState<CalendarLayoutMode>('month');
  const [rightTab, setRightTab] = useState<RightPanelTab>('festivals');
  const [mobilePane, setMobilePane] = useState<MobilePane>('calendar');
  const [showFloatingWidget, setShowFloatingWidget] = useState(false);
  const [showMobileTheme, setShowMobileTheme] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [imageModalMonthId, setImageModalMonthId] = useState(defaultDate.mm);

  const handleOpenMonthImage = (monthId: number) => {
    setImageModalMonthId(monthId);
    setImageModalOpen(true);
  };

  const allFestivals = useMemo(() => getAllFestivalsFlat(months), [months]);
  const eventDates = useMemo(() => new Set(events.map((e) => e.dateKey)), [events]);

  const currentDayDetail =
    getDayDetail(months, selectedMonth, selectedDay) ??
    months[0].daily_details[0];

  const currentDateKey = makeDateKey(2027, selectedMonth, selectedDay);
  const isCurrentFavorite = favorites.includes(currentDateKey);
  const currentDayEvents = useMemo(
    () => events.filter((e) => e.dateKey === currentDateKey),
    [events, currentDateKey]
  );

  const nextMajorFestival = useMemo(() => {
    return (
      allFestivals.find(
        (f) => f.category === 'major' && f.dateKey > currentDateKey
      ) ?? null
    );
  }, [allFestivals, currentDateKey]);

  const accentInk = accent === 'amber' ? '#14171f' : '#ffffff';

  const handleSelectDate = (mm: number, dd: number) => {
    const safeMonth = Math.max(1, Math.min(12, mm));
    const maxDay = months.find((m) => m.id === safeMonth)?.total_days ?? 28;
    const safeDay = Math.max(1, Math.min(maxDay, dd));
    setSelectedMonth(safeMonth);
    setSelectedDay(safeDay);
  };

  const handleSelectMonth = (mm: number) => {
    const safeMonth = Math.max(1, Math.min(12, mm));
    const maxDay = months.find((m) => m.id === safeMonth)?.total_days ?? 28;
    setSelectedMonth(safeMonth);
    if (selectedDay > maxDay) setSelectedDay(maxDay);
  };

  const handleStepDay = (delta: number) => {
    const next = stepDate(2027, selectedMonth, selectedDay, delta);
    setSelectedMonth(next.mm);
    setSelectedDay(next.dd);
  };

  const handleJumpToday = () => {
    const target = getDefault2027Date();
    setDefaultDate(target);
    setSelectedMonth(target.mm);
    setSelectedDay(target.dd);
    setLayoutMode('month');
  };

  // Watch clock once a minute so crossing midnight into/within 2027 updates the default day automatically
  useEffect(() => {
    const id = window.setInterval(() => {
      const latest = getDefault2027Date();
      setDefaultDate((prev) => {
        if (prev.yy === latest.yy && prev.mm === latest.mm && prev.dd === latest.dd) {
          return prev;
        }
        // Automatically switch only when transitioning into a new real 2027 day
        setSelectedMonth(latest.mm);
        setSelectedDay(latest.dd);
        return latest;
      });
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  // Keyboard shortcuts when not typing in an input or viewing the sheet modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (imageModalOpen) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        handleStepDay(1);
      } else if (e.key === 'ArrowLeft') {
        handleStepDay(-1);
      } else if (e.key.toLowerCase() === 'f') {
        onToggleFavorite(currentDateKey);
      } else if (e.key.toLowerCase() === 'y') {
        setLayoutMode((prev) => (prev === 'month' ? 'year' : 'month'));
      } else if (e.key.toLowerCase() === 't') {
        handleJumpToday();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Auto-dismiss sync notification
  useEffect(() => {
    if (!syncMessage) return;
    const id = window.setTimeout(onClearSyncMessage, 4500);
    return () => window.clearTimeout(id);
  }, [syncMessage, onClearSyncMessage]);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--dm-canvas)] text-[var(--dm-text)] lg:h-screen lg:overflow-hidden">
      {/* Compact Workspace Top Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[var(--dm-border)] bg-[var(--dm-surface)] px-4 sm:px-6 no-print">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-2 font-display text-lg font-extrabold tracking-tight text-[var(--dm-text)] hover:opacity-80 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Calendar className="h-4 w-4" style={{ color: 'var(--dm-accent)' }} />
            <span>Daymark</span>
          </button>
          <span className="hidden text-xs text-[var(--dm-text-subtle)] sm:inline whitespace-nowrap">
            / 2027
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Language Switcher */}
          <div
            className="inline-flex items-center rounded-lg border border-[var(--dm-border)] bg-[var(--dm-surface-muted)] p-0.5"
            role="group"
            aria-label="Language switch"
          >
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'en' ? '' : 'text-[var(--dm-text-muted)] hover:text-[var(--dm-text)]'
              }`}
              style={
                lang === 'en'
                  ? { backgroundColor: 'var(--dm-accent)', color: accentInk }
                  : undefined
              }
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('te')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'te' ? '' : 'text-[var(--dm-text-muted)] hover:text-[var(--dm-text)]'
              }`}
              style={
                lang === 'te'
                  ? { backgroundColor: 'var(--dm-accent)', color: accentInk }
                  : undefined
              }
            >
              తెలుగు
            </button>
          </div>

          {/* Desktop Theme Controls */}
          <div className="hidden md:block">
            <ThemeControls
              themeMode={themeMode}
              onToggleMode={onToggleMode}
              accent={accent}
              onSelectAccent={onSelectAccent}
              lang={lang}
              compact
            />
          </div>

          {/* Mobile Theme Toggle Button */}
          <button
            type="button"
            onClick={() => setShowMobileTheme((v) => !v)}
            aria-label="Theme colors"
            className="btn btn-ghost btn-sm btn-square md:hidden text-[var(--dm-text)]"
          >
            <Palette className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onGoHome}
            title={lang === 'te' ? 'హోమ్ పేజీ' : 'Home page'}
            aria-label="Back to landing page"
            className="btn btn-ghost btn-sm btn-square hidden sm:inline-flex text-[var(--dm-text-muted)] hover:text-[var(--dm-text)]"
          >
            <Home className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onSignOut}
            title={lang === 'te' ? 'పేరు తొలగించి హోమ్‌కు వెళ్ళండి' : 'Clear name & return to hero'}
            aria-label="Reset username and return to hero"
            className="btn btn-ghost btn-sm btn-square text-[var(--dm-text-muted)] hover:text-rose-500"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Optional Mobile Theme Strip */}
      {showMobileTheme && (
        <div className="flex items-center justify-center border-b border-[var(--dm-border)] bg-[var(--dm-surface)] px-4 py-2.5 md:hidden no-print">
          <ThemeControls
            themeMode={themeMode}
            onToggleMode={onToggleMode}
            accent={accent}
            onSelectAccent={onSelectAccent}
            lang={lang}
          />
        </div>
      )}

      {/* Sync Toast Feedback */}
      {syncMessage && (
        <div className="border-b border-[var(--dm-border)] bg-[var(--dm-surface-muted)] px-4 py-2 text-center text-xs font-medium text-[var(--dm-text-muted)] no-print">
          {syncMessage}
        </div>
      )}

      {/* Mobile Segmented Panel Switcher (visible below lg breakpoint) */}
      <div className="grid grid-cols-3 border-b border-[var(--dm-border)] bg-[var(--dm-surface)] p-1 lg:hidden no-print">
        {(
          [
            { id: 'day', labelEn: 'Day', labelTe: 'రోజు' },
            { id: 'calendar', labelEn: 'Calendar', labelTe: 'క్యాలెండర్' },
            { id: 'festivals', labelEn: 'Festivals', labelTe: 'పండుగలు' },
          ] as const
        ).map((item) => {
          const active = mobilePane === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setMobilePane(item.id)}
              className={`h-10 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                active ? '' : 'text-[var(--dm-text-muted)]'
              }`}
              style={
                active
                  ? { backgroundColor: 'var(--dm-accent)', color: accentInk }
                  : undefined
              }
            >
              {lang === 'te' ? item.labelTe : item.labelEn}
            </button>
          );
        })}
      </div>

      {/* Main THREE Vertical Portions Layout */}
      <main className="flex-1 lg:grid lg:grid-cols-[minmax(280px,24%)_minmax(0,1fr)_minmax(290px,26%)] lg:overflow-hidden print-full">
        {/* Portion 1: Current Day Accent Panel */}
        <div className={`${mobilePane === 'day' ? 'block' : 'hidden'} lg:block lg:h-full lg:overflow-hidden`}>
          <DayFocusPanel
            day={currentDayDetail}
            lang={lang}
            accent={accent}
            userName={userName}
            onEditName={onEditName}
            isFavorite={isCurrentFavorite}
            onToggleFavorite={onToggleFavorite}
            dayEvents={currentDayEvents}
            onAddEvent={onAddEvent}
            onRemoveEvent={onRemoveEvent}
            onStepDay={handleStepDay}
            nextMajorFestival={nextMajorFestival}
            onSelectDate={(mm, dd) => {
              handleSelectDate(mm, dd);
              setMobilePane('calendar');
            }}
          />
        </div>

        {/* Portion 2: Actual Minimalist Calendar (Month & Full-Year Overview) */}
        <div className={`${mobilePane === 'calendar' ? 'block' : 'hidden'} lg:block lg:h-full lg:overflow-hidden`}>
          <CalendarGridPanel
            months={months}
            selectedMonth={selectedMonth}
            selectedDay={selectedDay}
            onSelectDate={handleSelectDate}
            onSelectMonth={handleSelectMonth}
            layoutMode={layoutMode}
            onChangeLayoutMode={setLayoutMode}
            lang={lang}
            accent={accent}
            favorites={favorites}
            eventDates={eventDates}
            isSyncing={isSyncing}
            onSync={() => onSync()}
            lastSyncedAt={lastSyncedAt}
            onJumpToday={handleJumpToday}
            isRealToday2027={isRealToday2027}
            onOpenMonthImage={handleOpenMonthImage}
          />
        </div>

        {/* Portion 3: All Festivals in Month, Favorites, Personal Notes & Widgets */}
        <div className={`${mobilePane === 'festivals' ? 'block' : 'hidden'} lg:block lg:h-full lg:overflow-hidden`}>
          <MonthInsightsPanel
            months={months}
            allFestivals={allFestivals}
            selectedMonth={selectedMonth}
            selectedDay={selectedDay}
            currentDayDetail={currentDayDetail}
            lang={lang}
            accent={accent}
            themeMode={themeMode}
            userName={userName}
            activeTab={rightTab}
            onChangeTab={setRightTab}
            favorites={favorites}
            onToggleFavorite={onToggleFavorite}
            events={events}
            onRemoveEvent={onRemoveEvent}
            onSelectDate={(mm, dd) => {
              handleSelectDate(mm, dd);
              setMobilePane('calendar');
            }}
            showFloatingWidget={showFloatingWidget}
            onToggleFloatingWidget={() => setShowFloatingWidget((v) => !v)}
            nextMajorFestival={nextMajorFestival}
            onOpenMonthImage={handleOpenMonthImage}
          />
        </div>
      </main>

      {/* Optional Floating Mini Widget */}
      <AnimatePresence>
        {showFloatingWidget && (
          <FloatingWidget
            key="floating-mini-widget"
            day={currentDayDetail}
            lang={lang}
            accent={accent}
            isFavorite={isCurrentFavorite}
            onToggleFavorite={onToggleFavorite}
            onStepDay={handleStepDay}
            onClose={() => setShowFloatingWidget(false)}
          />
        )}
      </AnimatePresence>

      {/* Full-Month Traditional Calendar Sheet (.webp) Viewer & Downloader */}
      <MonthImageModal
        isOpen={imageModalOpen}
        months={months}
        activeMonthId={imageModalMonthId}
        onChangeMonth={setImageModalMonthId}
        lang={lang}
        accent={accent}
        onClose={() => setImageModalOpen(false)}
      />
    </div>
  );
};
