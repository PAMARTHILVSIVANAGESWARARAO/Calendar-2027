import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarPlus,
  Check,
  Code2,
  Download,
  Heart,
  Image as ImageIcon,
  LayoutPanelLeft,
  Printer,
  Search,
  StickyNote,
  Trash2,
} from 'lucide-react';
import {
  AccentTheme,
  DayDetail,
  FestivalFilter,
  FlatFestival,
  Language,
  MonthData,
  PersonalEvent,
  RightPanelTab,
  ThemeMode,
} from '../types/calendar';
import {
  getDayDetail,
  getWeekdayIndex,
  makeDateKey,
  pad2,
  parseDateKey,
} from '../utils/calendarUtils';
import {
  buildWidgetEmbedCode,
  downloadIcsFile,
  downloadWidgetPng,
} from '../utils/exportUtils';
import { MONTH_NAMES, MONTH_SHORT, WEEKDAYS_FULL } from '../utils/themes';
import { MoonPhaseIcon } from './MoonPhaseIcon';

interface MonthInsightsPanelProps {
  months: MonthData[];
  allFestivals: FlatFestival[];
  selectedMonth: number;
  selectedDay: number;
  currentDayDetail: DayDetail;
  lang: Language;
  accent: AccentTheme;
  themeMode: ThemeMode;
  userName: string;
  activeTab: RightPanelTab;
  onChangeTab: (tab: RightPanelTab) => void;
  favorites: string[];
  onToggleFavorite: (dateKey: string) => void;
  events: PersonalEvent[];
  onRemoveEvent: (id: string) => void;
  onSelectDate: (mm: number, dd: number) => void;
  showFloatingWidget: boolean;
  onToggleFloatingWidget: () => void;
  nextMajorFestival: FlatFestival | null;
  onOpenMonthImage: (monthId: number) => void;
}

export const MonthInsightsPanel: React.FC<MonthInsightsPanelProps> = ({
  months,
  allFestivals,
  selectedMonth,
  selectedDay,
  currentDayDetail,
  lang,
  accent,
  themeMode,
  userName,
  activeTab,
  onChangeTab,
  favorites,
  onToggleFavorite,
  events,
  onRemoveEvent,
  onSelectDate,
  showFloatingWidget,
  onToggleFloatingWidget,
  nextMajorFestival,
  onOpenMonthImage,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [scopeAllYear, setScopeAllYear] = useState(false);
  const [category, setCategory] = useState<FestivalFilter>('all');
  const [copiedEmbed, setCopiedEmbed] = useState(false);

  const accentInk = accent === 'amber' ? '#14171f' : '#ffffff';
  const currentDateKey = makeDateKey(2027, selectedMonth, selectedDay);

  const filteredFestivals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allFestivals.filter((fest) => {
      if (!scopeAllYear && !q && fest.mm !== selectedMonth) return false;
      if (category !== 'all' && fest.category !== category) return false;
      if (q) {
        return (
          fest.nameEn.toLowerCase().includes(q) ||
          fest.nameTe.toLowerCase().includes(q) ||
          fest.astrologyEn.toLowerCase().includes(q) ||
          MONTH_NAMES.en[fest.mm - 1].toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allFestivals, scopeAllYear, searchQuery, selectedMonth, category]);

  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => a.dateKey.localeCompare(b.dateKey)),
    [events]
  );

  const handleExportMonthIcs = () => {
    const items = allFestivals
      .filter((f) => f.mm === selectedMonth)
      .map((f) => ({
        yy: f.yy,
        mm: f.mm,
        dd: f.dd,
        title: lang === 'te' ? f.nameTe : f.nameEn,
        description: lang === 'te' ? f.astrologyTe : f.astrologyEn,
      }));
    const monthEvents = events
      .filter((e) => parseDateKey(e.dateKey).mm === selectedMonth)
      .map((e) => {
        const { yy, mm, dd } = parseDateKey(e.dateKey);
        return { yy, mm, dd, title: e.title, description: e.time ? `Time: ${e.time}` : 'Personal event' };
      });
    downloadIcsFile(
      `daymark-2027-${MONTH_NAMES.en[selectedMonth - 1].toLowerCase()}.ics`,
      [...items, ...monthEvents]
    );
  };

  const handleDownloadPng = () => {
    const dayEvents = events.filter((e) => e.dateKey === currentDateKey);
    downloadWidgetPng({
      day: currentDayDetail,
      lang,
      accent,
      mode: themeMode,
      events: dayEvents,
      userName,
    });
  };

  const handleCopyEmbed = async () => {
    const code = buildWidgetEmbedCode({
      day: currentDayDetail,
      lang,
      accent,
      mode: themeMode,
    });
    try {
      await navigator.clipboard.writeText(code);
      setCopiedEmbed(true);
      window.setTimeout(() => setCopiedEmbed(false), 2000);
    } catch {
      setCopiedEmbed(false);
    }
  };

  const categoryOptions: Array<{ id: FestivalFilter; labelEn: string; labelTe: string }> = [
    { id: 'all', labelEn: 'All', labelTe: 'అన్నీ' },
    { id: 'major', labelEn: 'Major', labelTe: 'ప్రధాన' },
    { id: 'ekadashi', labelEn: 'Ekadashi', labelTe: 'ఏకాదశి' },
    { id: 'moon', labelEn: 'Moon', labelTe: 'తిథులు' },
    { id: 'observance', labelEn: 'Other', labelTe: 'ఇతర' },
  ];

  const tabs: Array<{ id: RightPanelTab; labelEn: string; labelTe: string; count?: number }> = [
    {
      id: 'festivals',
      labelEn: 'Festivals',
      labelTe: 'పండుగలు',
      count: allFestivals.filter((f) => f.mm === selectedMonth).length,
    },
    { id: 'favorites', labelEn: 'Saved', labelTe: 'ఇష్టం', count: favorites.length },
    { id: 'notes', labelEn: 'Notes', labelTe: 'నోట్స్', count: events.length },
    { id: 'widgets', labelEn: 'Widgets', labelTe: 'విడ్జెట్స్' },
  ];

  return (
    <aside
      className="flex h-full flex-col border-t border-[var(--dm-border)] bg-[var(--dm-surface-muted)] lg:border-l lg:border-t-0 no-print"
      aria-label={lang === 'te' ? 'నెల పండుగలు మరియు విడ్జెట్స్' : 'Month festivals and tools'}
    >
      {/* Top Tabs */}
      <div className="border-b border-[var(--dm-border)] px-4 pt-4">
        <div
          className="grid grid-cols-4 gap-1"
          role="tablist"
          aria-label="Right panel sections"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeTab(tab.id)}
                className={`relative pb-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'text-[var(--dm-text)]'
                    : 'text-[var(--dm-text-subtle)] hover:text-[var(--dm-text)]'
                }`}
              >
                <span>{lang === 'te' ? tab.labelTe : tab.labelEn}</span>
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span className="ml-1 text-[10px] tabular-nums opacity-70">{tab.count}</span>
                )}
                {active && (
                  <motion.span
                    layoutId="rightPanelTabUnderline"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                    style={{ backgroundColor: 'var(--dm-accent)' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 dm-scroll">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
        {activeTab === 'festivals' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-[var(--dm-text)]">
                {scopeAllYear || searchQuery.trim()
                  ? lang === 'te'
                    ? '2027 పండుగల జాబితా'
                    : 'All 2027 Festivals'
                  : lang === 'te'
                  ? `${MONTH_NAMES.te[selectedMonth - 1]} పండుగలు`
                  : `${MONTH_NAMES.en[selectedMonth - 1]} Festivals`}
              </h2>
              <button
                type="button"
                onClick={() => setScopeAllYear((v) => !v)}
                className="text-[11px] font-semibold hover:underline cursor-pointer whitespace-nowrap"
                style={{ color: 'var(--dm-accent)' }}
              >
                {scopeAllYear
                  ? lang === 'te'
                    ? 'ఈ నెల మాత్రమే'
                    : 'This month'
                  : lang === 'te'
                  ? 'మొత్తం 2027'
                  : 'Full year'}
              </button>
            </div>

            {/* Search Input */}
            <label className="input input-sm input-bordered flex w-full items-center gap-2 bg-[var(--dm-surface)] border-[var(--dm-border)] focus-within:border-[var(--dm-accent)]">
              <Search className="h-3.5 w-3.5 text-[var(--dm-text-subtle)] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={lang === 'te' ? 'పండుగ వెతకండి...' : 'Search festivals...'}
                className="w-full bg-transparent text-xs text-[var(--dm-text)] placeholder:text-[var(--dm-text-subtle)] focus:outline-none"
              />
            </label>

            {/* Category Filter Controls */}
            <div className="flex flex-wrap gap-1">
              {categoryOptions.map((opt) => {
                const active = category === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCategory(opt.id)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'shadow-xs'
                        : 'bg-[var(--dm-surface)] text-[var(--dm-text-muted)] hover:text-[var(--dm-text)] border border-[var(--dm-border)]'
                    }`}
                    style={
                      active
                        ? { backgroundColor: 'var(--dm-accent)', color: accentInk }
                        : undefined
                    }
                  >
                    {lang === 'te' ? opt.labelTe : opt.labelEn}
                  </button>
                );
              })}
            </div>

            {/* List */}
            {filteredFestivals.length === 0 ? (
              <div className="rounded-xl border border-[var(--dm-border)] bg-[var(--dm-surface)] p-5 text-center">
                <p className="text-xs text-[var(--dm-text-muted)]">
                  {lang === 'te'
                    ? 'ఈ ఫిల్టర్‌కు పండుగలు ఏవీ కనబడలేదు.'
                    : 'No festivals match your current filter.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCategory('all');
                  }}
                  className="mt-2 text-xs font-semibold hover:underline cursor-pointer"
                  style={{ color: 'var(--dm-accent)' }}
                >
                  {lang === 'te' ? 'ఫిల్టర్ క్లియర్ చేయండి' : 'Clear filters'}
                </button>
              </div>
            ) : (
              <ul className="space-y-1.5">
                {filteredFestivals.map((fest, idx) => {
                  const isActive = fest.dateKey === currentDateKey;
                  const isFav = favorites.includes(fest.dateKey);
                  return (
                    <li key={`${fest.dateKey}-${fest.nameEn}-${idx}`}>
                      <button
                        type="button"
                        onClick={() => onSelectDate(fest.mm, fest.dd)}
                        className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[var(--dm-surface)] border border-[var(--dm-accent)] shadow-xs'
                            : 'bg-[var(--dm-surface)] border border-transparent hover:border-[var(--dm-border)]'
                        }`}
                      >
                        <div className="flex w-10 shrink-0 flex-col items-center rounded-lg bg-[var(--dm-surface-muted)] py-1 tabular-nums">
                          <span className="text-[9px] font-semibold uppercase text-[var(--dm-text-subtle)]">
                            {MONTH_SHORT[lang][fest.mm - 1]}
                          </span>
                          <span
                            className="font-display text-sm font-extrabold leading-tight"
                            style={{ color: isActive ? 'var(--dm-accent)' : 'var(--dm-text)' }}
                          >
                            {pad2(fest.dd)}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold leading-snug text-[var(--dm-text)]">
                              {lang === 'te' ? fest.nameTe : fest.nameEn}
                            </span>
                            {isFav && (
                              <Heart
                                className="mt-0.5 h-3 w-3 shrink-0 fill-current"
                                style={{ color: 'var(--dm-accent)' }}
                              />
                            )}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[var(--dm-text-muted)]">
                            {lang === 'te' ? fest.astrologyTe : fest.astrologyEn}
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {activeTab === 'favorites' && (
          <div className="space-y-4">
            <h2 className="font-display text-sm font-bold text-[var(--dm-text)]">
              {lang === 'te' ? 'ఇష్టమైన రోజులు' : 'Favorite Days'}
            </h2>
            {favorites.length === 0 ? (
              <div className="rounded-xl border border-[var(--dm-border)] bg-[var(--dm-surface)] p-6 text-center">
                <Heart className="mx-auto h-6 w-6 text-[var(--dm-text-subtle)]" />
                <p className="mt-2.5 text-xs leading-relaxed text-[var(--dm-text-muted)]">
                  {lang === 'te'
                    ? 'మీకు ఇష్టమైన పండుగలు లేదా ప్రత్యేక తేదీలను సేవ్ చేయడానికి ఎడమ ప్యానెల్‌లో హార్ట్ బటన్ నొక్కండి.'
                    : 'Tap the Favorite button on any day to bookmark birthdays, festivals, and key milestones.'}
                </p>
              </div>
            ) : (
              <ul className="space-y-2">
                {favorites.map((key) => {
                  const { mm, dd } = parseDateKey(key);
                  const detail = getDayDetail(months, mm, dd);
                  const active = key === currentDateKey;
                  return (
                    <li
                      key={key}
                      className={`flex items-center justify-between gap-2 rounded-xl border bg-[var(--dm-surface)] p-3 ${
                        active ? 'border-[var(--dm-accent)]' : 'border-[var(--dm-border)]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectDate(mm, dd)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
                      >
                        <div
                          className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg text-xs font-extrabold tabular-nums"
                          style={{ backgroundColor: 'var(--dm-accent-soft)', color: 'var(--dm-accent)' }}
                        >
                          {pad2(dd)}
                          <span className="text-[8px] font-semibold uppercase">
                            {MONTH_SHORT[lang][mm - 1]}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-[var(--dm-text)]">
                            {detail?.festivals[lang][0] ??
                              `${MONTH_NAMES[lang][mm - 1]} ${pad2(dd)}`}
                          </div>
                          <div className="truncate text-[11px] text-[var(--dm-text-muted)]">
                            {detail?.astrology[lang]}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(key)}
                        aria-label="Remove favorite"
                        className="rounded p-1.5 text-[var(--dm-text-subtle)] hover:text-rose-500 cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="space-y-4">
            <h2 className="font-display text-sm font-bold text-[var(--dm-text)]">
              {lang === 'te' ? 'మీ వ్యక్తిగత ఈవెంట్లు' : 'Personal Events'}
            </h2>
            {sortedEvents.length === 0 ? (
              <div className="rounded-xl border border-[var(--dm-border)] bg-[var(--dm-surface)] p-6 text-center">
                <StickyNote className="mx-auto h-6 w-6 text-[var(--dm-text-subtle)]" />
                <p className="mt-2.5 text-xs leading-relaxed text-[var(--dm-text-muted)]">
                  {lang === 'te'
                    ? 'ఏదైనా రోజుకు ఈవెంట్ లేదా నోట్ జోడించడానికి ఎడమ వైపు ఉన్న "Create an Event" ఉపయోగించండి.'
                    : 'Use "Create an Event" in the left panel to add reminders, birthdays, or plans to any day in 2027.'}
                </p>
              </div>
            ) : (
              <ul className="space-y-2">
                {sortedEvents.map((ev) => {
                  const { mm, dd } = parseDateKey(ev.dateKey);
                  return (
                    <li
                      key={ev.id}
                      className="flex items-start justify-between gap-2 rounded-xl border border-[var(--dm-border)] bg-[var(--dm-surface)] p-3"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectDate(mm, dd)}
                        className="min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <div className="text-[11px] font-semibold tabular-nums text-[var(--dm-text-subtle)]">
                          {MONTH_SHORT[lang][mm - 1]} {pad2(dd)}, 2027
                          {ev.time ? ` · ${ev.time}` : ''}
                        </div>
                        <div className="mt-0.5 text-xs font-bold text-[var(--dm-text)] break-words">
                          {ev.title}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveEvent(ev.id)}
                        aria-label={`Delete ${ev.title}`}
                        className="rounded p-1 text-[var(--dm-text-subtle)] hover:text-rose-500 cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {activeTab === 'widgets' && (
          <div className="space-y-4">
            <h2 className="font-display text-sm font-bold text-[var(--dm-text)]">
              {lang === 'te' ? 'విడ్జెట్ స్టూడియో & ఎక్స్‌పోర్ట్' : 'Widget Studio & Export'}
            </h2>

            {/* Live Widget Preview Card */}
            <div className="overflow-hidden rounded-xl border border-[var(--dm-border)] bg-[var(--dm-surface)] shadow-sm">
              <div className="flex">
                <div
                  className="flex w-20 shrink-0 flex-col items-center justify-center p-3 text-center"
                  style={{ backgroundColor: 'var(--dm-accent)', color: accentInk }}
                >
                  <span className="font-display text-2xl font-extrabold tabular-nums leading-none">
                    {pad2(currentDayDetail.dd)}
                  </span>
                  <span className="mt-1 text-[9px] font-bold uppercase tracking-wider opacity-90">
                    {WEEKDAYS_FULL[lang][getWeekdayIndex(2027, currentDayDetail.mm, currentDayDetail.dd)].slice(0, 3)}
                  </span>
                </div>
                <div className="min-w-0 flex-1 p-3">
                  <div className="text-[10px] font-semibold text-[var(--dm-text-subtle)]">
                    {MONTH_NAMES[lang][currentDayDetail.mm - 1]} 2027
                  </div>
                  <div className="mt-0.5 truncate text-xs font-bold text-[var(--dm-text)]">
                    {currentDayDetail.festivals[lang][0] ?? currentDayDetail.astrology[lang]}
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-[10px] text-[var(--dm-text-muted)]">
                    <MoonPhaseIcon astrologyEn={currentDayDetail.astrology.en} size={11} />
                    <span className="truncate">{currentDayDetail.astrology[lang]}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Upcoming Festival Mini Widget */}
            {nextMajorFestival && (
              <div className="rounded-xl border border-[var(--dm-border)] bg-[var(--dm-surface)] p-3.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--dm-text-subtle)]">
                  {lang === 'te' ? 'రాబోయే ప్రధాన పండుగ' : 'Countdown Widget'}
                </div>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <span className="truncate text-xs font-bold text-[var(--dm-text)]">
                    {lang === 'te' ? nextMajorFestival.nameTe : nextMajorFestival.nameEn}
                  </span>
                  <span
                    className="shrink-0 text-xs font-bold tabular-nums"
                    style={{ color: 'var(--dm-accent)' }}
                  >
                    {MONTH_SHORT[lang][nextMajorFestival.mm - 1]} {pad2(nextMajorFestival.dd)}
                  </span>
                </div>
              </div>
            )}

            {/* Widget Actions */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={onToggleFloatingWidget}
                className="flex w-full items-center justify-between rounded-xl border border-[var(--dm-border)] bg-[var(--dm-surface)] px-3.5 py-2.5 text-xs font-semibold text-[var(--dm-text)] hover:border-[var(--dm-accent)] transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <LayoutPanelLeft className="h-4 w-4" style={{ color: 'var(--dm-accent)' }} />
                  {lang === 'te' ? 'ఫ్లోటింగ్ మినీ విడ్జెట్' : 'Floating Mini Widget'}
                </span>
                <span
                  className="text-[11px] font-bold"
                  style={{ color: showFloatingWidget ? 'var(--dm-accent)' : 'var(--dm-text-subtle)' }}
                >
                  {showFloatingWidget
                    ? lang === 'te'
                      ? 'ఆన్'
                      : 'ON'
                    : lang === 'te'
                    ? 'ఆఫ్'
                    : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenMonthImage(selectedMonth)}
                className="flex w-full items-center gap-2 rounded-xl border border-[var(--dm-border)] bg-[var(--dm-surface)] px-3.5 py-2.5 text-xs font-semibold text-[var(--dm-text)] hover:border-[var(--dm-accent)] transition-colors cursor-pointer"
              >
                <ImageIcon className="h-4 w-4" style={{ color: 'var(--dm-accent)' }} />
                <span>
                  {lang === 'te'
                    ? `${MONTH_SHORT.te[selectedMonth - 1]} పూర్తి షీట్ (.webp)`
                    : `View ${MONTH_SHORT.en[selectedMonth - 1]} Sheet (.webp)`}
                </span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPng}
                className="flex w-full items-center gap-2 rounded-xl border border-[var(--dm-border)] bg-[var(--dm-surface)] px-3.5 py-2.5 text-xs font-semibold text-[var(--dm-text)] hover:border-[var(--dm-accent)] transition-colors cursor-pointer"
              >
                <Download className="h-4 w-4" style={{ color: 'var(--dm-accent)' }} />
                <span>{lang === 'te' ? 'PNG విడ్జెట్ డౌన్‌లోడ్' : 'Download PNG Widget'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyEmbed}
                className="flex w-full items-center gap-2 rounded-xl border border-[var(--dm-border)] bg-[var(--dm-surface)] px-3.5 py-2.5 text-xs font-semibold text-[var(--dm-text)] hover:border-[var(--dm-accent)] transition-colors cursor-pointer"
              >
                {copiedEmbed ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Code2 className="h-4 w-4" style={{ color: 'var(--dm-accent)' }} />
                )}
                <span>
                  {copiedEmbed
                    ? lang === 'te'
                      ? 'కాపీ అయింది!'
                      : 'Embed HTML copied!'
                    : lang === 'te'
                    ? 'HTML ఎంబెడ్ కోడ్ కాపీ'
                    : 'Copy Embed HTML'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleExportMonthIcs}
                className="flex w-full items-center gap-2 rounded-xl border border-[var(--dm-border)] bg-[var(--dm-surface)] px-3.5 py-2.5 text-xs font-semibold text-[var(--dm-text)] hover:border-[var(--dm-accent)] transition-colors cursor-pointer"
              >
                <CalendarPlus className="h-4 w-4" style={{ color: 'var(--dm-accent)' }} />
                <span>
                  {lang === 'te'
                    ? `${MONTH_SHORT.te[selectedMonth - 1]} .ICS ఎక్స్‌పోర్ట్`
                    : `Export ${MONTH_SHORT.en[selectedMonth - 1]} (.ics)`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="flex w-full items-center gap-2 rounded-xl border border-[var(--dm-border)] bg-[var(--dm-surface)] px-3.5 py-2.5 text-xs font-semibold text-[var(--dm-text)] hover:border-[var(--dm-accent)] transition-colors cursor-pointer"
              >
                <Printer className="h-4 w-4" style={{ color: 'var(--dm-accent)' }} />
                <span>{lang === 'te' ? 'నెల ప్రింట్ చేయండి' : 'Print Month Sheet'}</span>
              </button>
            </div>
          </div>
        )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Subtle Footer Action */}
      {activeTab === 'festivals' && (
        <div className="grid grid-cols-2 gap-2 border-t border-[var(--dm-border)] px-4 py-3">
          <button
            type="button"
            onClick={() => onOpenMonthImage(selectedMonth)}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--dm-border)] bg-[var(--dm-surface)] py-2 text-xs font-semibold text-[var(--dm-text)] hover:border-[var(--dm-accent)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ImageIcon className="h-3.5 w-3.5" style={{ color: 'var(--dm-accent)' }} />
            <span>{lang === 'te' ? 'పూర్తి చిత్రం' : 'Month Sheet'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportMonthIcs}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--dm-border)] bg-[var(--dm-surface)] py-2 text-xs font-semibold text-[var(--dm-text)] hover:border-[var(--dm-accent)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" style={{ color: 'var(--dm-accent)' }} />
            <span>{lang === 'te' ? 'సేవ్ (.ics)' : 'Export .ics'}</span>
          </button>
        </div>
      )}
    </aside>
  );
};
