import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar as CalendarIcon,
  Check,
  Download,
  Globe,
  Heart,
  Image as ImageIcon,
  Layers,
  Menu,
  X,
} from 'lucide-react';
import { AccentTheme, Language, MonthData, ThemeMode } from '../types/calendar';
import {
  getAllFestivalsFlat,
  getDayDetail,
  getDefault2027Date,
  getFirstDayOfMonth,
  getWeekdayIndex,
  makeDateKey,
  pad2,
} from '../utils/calendarUtils';
import { MONTH_NAMES, MONTH_SHORT, WEEKDAYS_FULL, WEEKDAYS_SHORT } from '../utils/themes';
import { ThemeControls } from './ThemeControls';
import { MoonPhaseIcon } from './MoonPhaseIcon';
import { MonthImageModal } from './MonthImageModal';

interface LandingPageProps {
  months: MonthData[];
  userName: string;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  themeMode: ThemeMode;
  onToggleMode: () => void;
  accent: AccentTheme;
  onSelectAccent: (accent: AccentTheme) => void;
  onAccessCalendar: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  months,
  userName,
  lang,
  onChangeLang,
  themeMode,
  onToggleMode,
  accent,
  onSelectAccent,
  onAccessCalendar,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const defaultPreviewDate = useMemo(() => getDefault2027Date(), []);
  const previewMonth = defaultPreviewDate.mm;
  const [previewDay, setPreviewDay] = useState(defaultPreviewDate.dd);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState('');
  const [contactSent, setContactSent] = useState(false);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [imageModalMonthId, setImageModalMonthId] = useState(defaultPreviewDate.mm);

  const allFestivals = useMemo(() => getAllFestivalsFlat(months), [months]);
  const previewMonthData = months.find((m) => m.id === previewMonth) ?? months[0];
  const activePreviewDetail =
    getDayDetail(months, previewMonth, previewDay) ?? previewMonthData?.daily_details[0];
  const previewFestivals = useMemo(
    () => allFestivals.filter((f) => f.mm === previewMonth).slice(0, 6),
    [allFestivals, previewMonth]
  );

  const totalFestivalsCount = allFestivals.length;
  const totalDaysCount = useMemo(
    () => months.reduce((acc, m) => acc + m.total_days, 0),
    [months]
  );

  const previewFirstDay = getFirstDayOfMonth(2027, previewMonth);
  const previewTotalDays = previewMonthData?.total_days ?? 31;
  const accentTextColor = accent === 'amber' ? '#14171f' : '#ffffff';

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      setContactError(
        lang === 'te' ? 'దయచేసి అన్ని వివరాలను నమోదు చేయండి.' : 'Please complete all fields.'
      );
      return;
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim());
    if (!emailOk) {
      setContactError(
        lang === 'te' ? 'సరైన ఇమెయిల్ చిరునామాను నమోదు చేయండి.' : 'Please enter a valid email address.'
      );
      return;
    }
    setContactError('');
    setContactSent(true);
  };

  return (
    <div className="min-h-screen bg-[var(--dm-canvas)] text-[var(--dm-text)]">
      {/* Top Bar Contract: Brand — 4 nav links — 1 primary action */}
      <header className="sticky top-0 z-40 border-b border-[var(--dm-border)] bg-[var(--dm-surface)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="font-display text-xl font-extrabold tracking-tight text-[var(--dm-text)] whitespace-nowrap shrink-0"
          >
            Daymark
          </a>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--dm-text-muted)]"
            aria-label="Primary navigation"
          >
            <a
              href="#features"
              className="hover:text-[var(--dm-text)] transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'te' ? 'ఫీచర్లు' : 'Features'}
            </a>
            <a
              href="#preview"
              className="hover:text-[var(--dm-text)] transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'te' ? 'ప్రివ్యూ' : 'Preview'}
            </a>
            <a
              href="#about"
              className="hover:text-[var(--dm-text)] transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'te' ? 'గురించి' : 'About'}
            </a>
            <a
              href="#contact"
              className="hover:text-[var(--dm-text)] transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'te' ? 'సంప్రదించండి' : 'Contact'}
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onAccessCalendar}
              className="btn btn-sm h-10 border-0 px-4 font-semibold whitespace-nowrap shrink-0 hover:opacity-95"
              style={{
                backgroundColor: 'var(--dm-accent)',
                color: accentTextColor,
              }}
            >
              {userName
                ? lang === 'te'
                  ? 'క్యాలెండర్ తెరవండి'
                  : 'Open Calendar'
                : lang === 'te'
                ? 'క్యాలెండర్ యాక్సెస్'
                : 'Access Calendar'}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="btn btn-ghost btn-sm btn-square md:hidden text-[var(--dm-text)]"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="border-t border-[var(--dm-border)] bg-[var(--dm-surface)] px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-medium text-[var(--dm-text)]">
              <a href="#features" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                {lang === 'te' ? 'ఫీచర్లు' : 'Features'}
              </a>
              <a href="#preview" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                {lang === 'te' ? 'ప్రివ్యూ' : 'Preview'}
              </a>
              <a href="#about" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                {lang === 'te' ? 'గురించి' : 'About'}
              </a>
              <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                {lang === 'te' ? 'సంప్రదించండి' : 'Contact'}
              </a>
            </div>
          </nav>
        )}
      </header>

      <main id="top">
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <motion.div
              className="lg:col-span-5"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="text-sm font-medium text-[var(--dm-text-muted)]">
                {lang === 'te' ? '2027 · ఇంగ్లీష్ & తెలుగు క్యాలెండర్' : '2027 Edition · English & Telugu'}
              </p>

              <h1
                className="mt-4 font-display font-extrabold tracking-tight text-[var(--dm-text)] leading-[1.08]"
                style={{
                  fontSize: 'clamp(2.35rem, 4.2vw, 3.6rem)',
                  textWrap: 'balance',
                }}
              >
                {lang === 'te'
                  ? '2027 ను ప్రశాంతంగా, స్పష్టంగా ప్లాన్ చేయండి.'
                  : 'Plan 2027 with quiet clarity.'}
              </h1>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-[var(--dm-text-muted)]">
                {lang === 'te'
                  ? 'మూడు విభాగాల మినిమల్ క్యాలెండర్: నేటి తేదీ & తిథి, పూర్తి నెల & సంవత్సర వీక్షణ, మరియు నెలలోని అన్ని పండుగలు ఒకే చోట. మీకు ఇష్టమైన రోజులను సేవ్ చేసుకోండి మరియు విడ్జెట్‌లను డౌన్‌లోడ్ చేయండి.'
                  : 'A three-panel minimalist calendar pairing daily tithi astrology, the full 2027 year view, and every monthly festival in English and Telugu—with favorites, personal events, multi-color themes, and downloadable widgets.'}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={onAccessCalendar}
                  className="btn h-12 border-0 px-6 text-sm font-semibold shadow-sm hover:opacity-95"
                  style={{
                    backgroundColor: 'var(--dm-accent)',
                    color: accentTextColor,
                  }}
                >
                  <CalendarIcon className="h-4 w-4" />
                  <span>{lang === 'te' ? 'క్యాలెండర్ యాక్సెస్ చేయండి' : 'Access Calendar'}</span>
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              </div>

              {/* Theme & Language bar placed cleanly below CTA */}
              <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-[var(--dm-border)] pt-6">
                <ThemeControls
                  themeMode={themeMode}
                  onToggleMode={onToggleMode}
                  accent={accent}
                  onSelectAccent={onSelectAccent}
                  lang={lang}
                />

                <div
                  className="inline-flex items-center rounded-lg border border-[var(--dm-border)] bg-[var(--dm-surface)] p-0.5"
                  role="group"
                  aria-label="Language switch"
                >
                  <button
                    type="button"
                    onClick={() => onChangeLang('en')}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      lang === 'en'
                        ? 'text-white'
                        : 'text-[var(--dm-text-muted)] hover:text-[var(--dm-text)]'
                    }`}
                    style={
                      lang === 'en'
                        ? { backgroundColor: 'var(--dm-accent)', color: accentTextColor }
                        : undefined
                    }
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeLang('te')}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      lang === 'te'
                        ? 'text-white'
                        : 'text-[var(--dm-text-muted)] hover:text-[var(--dm-text)]'
                    }`}
                    style={
                      lang === 'te'
                        ? { backgroundColor: 'var(--dm-accent)', color: accentTextColor }
                        : undefined
                    }
                  >
                    తెలుగు
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Interactive 3-Segment Hero Preview inspired by the attached image */}
            <motion.div
              className="lg:col-span-7"
              id="preview"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.48, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="overflow-hidden rounded-2xl border border-[var(--dm-border)] bg-[var(--dm-surface)] shadow-xl">
                <div className="grid grid-cols-1 sm:grid-cols-12">
                  {/* Panel 1: Accent Day Focus */}
                  <div
                    className="flex flex-col justify-between p-5 sm:col-span-4 transition-colors duration-200"
                    style={{
                      backgroundColor: 'var(--dm-accent)',
                      color: accentTextColor,
                    }}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold opacity-90">
                      <span>{MONTH_SHORT[lang][previewMonth - 1]} 2027</span>
                      {activePreviewDetail && (
                        <MoonPhaseIcon astrologyEn={activePreviewDetail.astrology.en} size={16} />
                      )}
                    </div>

                    <div className="my-5 overflow-hidden">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`${previewMonth}-${previewDay}`}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <div className="font-display text-6xl font-extrabold leading-none tabular-nums">
                            {pad2(previewDay)}
                          </div>
                          <div className="mt-2 text-xs font-semibold tracking-wider uppercase opacity-95">
                            {WEEKDAYS_FULL[lang][getWeekdayIndex(2027, previewMonth, previewDay)]}
                          </div>
                          <div className="mt-1 text-xs opacity-85">
                            {activePreviewDetail?.astrology[lang]}
                          </div>
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    <div className="border-t border-current/20 pt-3">
                      <div className="text-xs font-semibold opacity-80">
                        {lang === 'te' ? 'నేటి విశేషాలు' : 'Selected Day'}
                      </div>
                      <p className="mt-1 text-xs font-medium leading-snug">
                        {activePreviewDetail?.festivals[lang]?.[0] ??
                          (lang === 'te' ? 'ప్రశాంతమైన రోజు' : 'No festival listed')}
                      </p>
                    </div>
                  </div>

                  {/* Panel 2: Minimal Calendar Grid */}
                  <div className="border-b border-[var(--dm-border)] p-4 sm:col-span-5 sm:border-b-0 sm:border-r">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-bold text-[var(--dm-text)]">
                        {MONTH_NAMES[lang][previewMonth - 1]}
                      </span>
                      <span className="text-xs font-medium tabular-nums text-[var(--dm-text-subtle)]">
                        2027
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-7 text-center text-[10px] font-semibold text-[var(--dm-text-subtle)]">
                      {WEEKDAYS_SHORT[lang].map((d) => (
                        <div key={d} className="py-1">
                          {d}
                        </div>
                      ))}
                    </div>

                    <div className="mt-1 grid grid-cols-7 gap-y-1 text-center text-xs tabular-nums">
                      {Array.from({ length: previewFirstDay }).map((_, idx) => (
                        <div key={`blank-${idx}`} className="py-1.5 text-[var(--dm-text-subtle)]/40">
                          ·
                        </div>
                      ))}
                      {Array.from({ length: previewTotalDays }).map((_, idx) => {
                        const dd = idx + 1;
                        const detail = previewMonthData?.daily_details.find((d) => d.dd === dd);
                        const hasFest = (detail?.festivals.en.length ?? 0) > 0;
                        const isSelected = dd === previewDay;
                        return (
                          <button
                            key={dd}
                            type="button"
                            onClick={() => setPreviewDay(dd)}
                            className={`relative mx-auto flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium transition-colors cursor-pointer ${
                              isSelected
                                ? 'font-bold shadow-sm'
                                : 'text-[var(--dm-text)] hover:bg-[var(--dm-surface-muted)]'
                            }`}
                            style={
                              isSelected
                                ? { backgroundColor: 'var(--dm-accent)', color: accentTextColor }
                                : undefined
                            }
                          >
                            {pad2(dd)}
                            {hasFest && !isSelected && (
                              <span
                                className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: 'var(--dm-dot-festival)' }}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Panel 3: Monthly Festivals Strip */}
                  <div className="bg-[var(--dm-surface-muted)] p-4 sm:col-span-3">
                    <div className="text-xs font-bold text-[var(--dm-text)]">
                      {lang === 'te'
                        ? `${MONTH_NAMES.te[previewMonth - 1]} పండుగలు`
                        : `${MONTH_SHORT.en[previewMonth - 1]} Festivals`}
                    </div>
                    <ul className="mt-3 space-y-2">
                      {previewFestivals.map((fest) => {
                        const active = fest.dd === previewDay;
                        return (
                          <li key={`${fest.dateKey}-${fest.nameEn}`}>
                            <button
                              type="button"
                              onClick={() => setPreviewDay(fest.dd)}
                              className={`w-full rounded-md px-2 py-1.5 text-left transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[var(--dm-surface)] text-[var(--dm-text)] shadow-xs'
                                  : 'text-[var(--dm-text-muted)] hover:bg-[var(--dm-surface)]/70 hover:text-[var(--dm-text)]'
                              }`}
                            >
                              <div className="flex items-baseline gap-1.5">
                                <span
                                  className="text-[11px] font-bold tabular-nums shrink-0"
                                  style={{ color: 'var(--dm-accent)' }}
                                >
                                  {pad2(fest.dd)}
                                </span>
                                <span className="truncate text-[11px] font-medium">
                                  {lang === 'te' ? fest.nameTe : fest.nameEn}
                                </span>
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setImageModalMonthId(previewMonth);
                    setImageModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold hover:underline cursor-pointer"
                  style={{ color: 'var(--dm-accent)' }}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>
                    {lang === 'te'
                      ? `${MONTH_NAMES.te[previewMonth - 1]} పూర్తి షీట్ (.webp) చూడండి`
                      : `View full ${MONTH_NAMES.en[previewMonth - 1]} sheet (.webp)`}
                  </span>
                </button>
                <p className="text-[var(--dm-text-subtle)]">
                  {lang === 'te'
                    ? 'ప్రివ్యూలో ఏదైనా తేదీని క్లిక్ చేసి చూడండి — మూడు విభాగాలు తక్షణమే మారుతాయి.'
                    : 'Click any date in the live preview above to test the three-panel layout.'}
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Section — Asymmetric Bento Grid */}
        <section
          id="features"
          className="border-t border-[var(--dm-border)] bg-[var(--dm-surface)] py-16 lg:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[var(--dm-text-muted)]">
                {lang === 'te' ? 'ప్రధాన సదుపాయాలు' : 'Features'}
              </p>
              <h2
                className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--dm-text)] sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                {lang === 'te'
                  ? 'ప్రతి రోజుకు, ప్రతి పండుగకు సరిపడే మూడు విభాగాలు.'
                  : 'Three quiet panels designed around how you read a calendar.'}
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-6">
              {/* Wide marquee card */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col justify-between rounded-2xl border border-[var(--dm-border)] bg-[var(--dm-surface-muted)] p-6 md:col-span-4"
              >
                <div>
                  <Layers className="h-5 w-5" style={{ color: 'var(--dm-accent)' }} />
                  <h3 className="mt-4 font-display text-xl font-bold text-[var(--dm-text)]">
                    {lang === 'te'
                      ? '01. మూడు నిలువు విభాగాలు + పూర్తి సంవత్సరం'
                      : '01. Three-panel workspace and full-year overview'}
                  </h3>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--dm-text-muted)]">
                    {lang === 'te'
                      ? 'ఎడమ వైపు ప్రస్తుత రోజు వివరాలు మరియు తిథి, మధ్యలో మినిమల్ క్యాలెండర్ గ్రిడ్, కుడి వైపు ఆ నెలలోని అన్ని పండుగలు, ఇష్టమైన రోజులు మరియు విడ్జెట్ స్టూడియో. ఒకే క్లిక్‌తో మొత్తం 2027 సంవత్సరాన్ని చూడవచ్చు.'
                      : 'Current date and lunar phase sit in the accent panel, the clean calendar grid anchors the center, and monthly festivals, favorites, notes, and widgets live on the right. Switch to the full 12-month 2027 overview anytime.'}
                  </p>
                </div>
                <div className="mt-6 grid grid-cols-3 gap-2 text-xs font-medium">
                  <div
                    className="rounded-lg px-3 py-2.5 text-center"
                    style={{ backgroundColor: 'var(--dm-accent)', color: accentTextColor }}
                  >
                    {lang === 'te' ? '1. నేటి రోజు' : '1. Current Day'}
                  </div>
                  <div className="rounded-lg border border-[var(--dm-border)] bg-[var(--dm-surface)] px-3 py-2.5 text-center text-[var(--dm-text)]">
                    {lang === 'te' ? '2. క్యాలెండర్' : '2. Month / Year'}
                  </div>
                  <div className="rounded-lg border border-[var(--dm-border)] bg-[var(--dm-surface)] px-3 py-2.5 text-center text-[var(--dm-text)]">
                    {lang === 'te' ? '3. పండుగలు' : '3. Festivals'}
                  </div>
                </div>
              </motion.div>

              {/* Bilingual card */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.38, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl border border-[var(--dm-border)] bg-[var(--dm-surface-muted)] p-6 md:col-span-2"
              >
                <Globe className="h-5 w-5" style={{ color: 'var(--dm-accent)' }} />
                <h3 className="mt-4 font-display text-xl font-bold text-[var(--dm-text)]">
                  {lang === 'te' ? '02. తెలుగు & ఇంగ్లీష్' : '02. English & Telugu'}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--dm-text-muted)]">
                  {lang === 'te'
                    ? 'ప్రతి పండుగ, తిథి, వారం మరియు నెల పేరును ఒకే క్లిక్‌తో తెలుగు లేదా ఇంగ్లీష్‌లో చూడండి.'
                    : 'Toggle live between English and Telugu for every festival, tithi, weekday, and month header.'}
                </p>
                <div className="mt-5 space-y-2 border-t border-[var(--dm-border)] pt-4 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--dm-text-muted)]">Apr 07</span>
                    <span className="font-semibold text-[var(--dm-text)]">
                      {lang === 'te' ? 'ఉగాది' : 'Ugadi'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--dm-text-muted)]">Oct 29</span>
                    <span className="font-semibold text-[var(--dm-text)]">
                      {lang === 'te' ? 'దీపావళి' : 'Deepavali'}
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Favorites & Personal Events */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.38, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl border border-[var(--dm-border)] bg-[var(--dm-surface-muted)] p-6 md:col-span-3"
              >
                <Heart className="h-5 w-5" style={{ color: 'var(--dm-accent)' }} />
                <h3 className="mt-4 font-display text-xl font-bold text-[var(--dm-text)]">
                  {lang === 'te'
                    ? '03. ఇష్టమైన రోజులు & వ్యక్తిగత ఈవెంట్లు'
                    : '03. Favorites and personal events'}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--dm-text-muted)]">
                  {lang === 'te'
                    ? 'పుట్టినరోజులు, పండుగలు లేదా ముఖ్యమైన తేదీలను ఫేవరెట్ చేయండి మరియు నేరుగా ఆ రోజుకు మీ నోట్స్/ఈవెంట్లు జోడించండి. అంతా మీ బ్రౌజర్‌లో సురక్షితంగా సేవ్ అవుతుంది.'
                    : 'Bookmark meaningful dates as favorites and add personal events directly inside the day panel. Everything persists automatically in local storage—no account required.'}
                </p>
              </motion.div>

              {/* Widgets & Export */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.38, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl border border-[var(--dm-border)] bg-[var(--dm-surface-muted)] p-6 md:col-span-3"
              >
                <Download className="h-5 w-5" style={{ color: 'var(--dm-accent)' }} />
                <h3 className="mt-4 font-display text-xl font-bold text-[var(--dm-text)]">
                  {lang === 'te'
                    ? '04. పూర్తి నెల చిత్రాలు, విడ్జెట్లు & .ICS'
                    : '04. Month sheets (.webp), widgets & .ics'}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--dm-text-muted)]">
                  {lang === 'te'
                    ? 'ప్రతి నెల యొక్క సంప్రదాయ తెలుగు .webp క్యాలెండర్ షీట్‌ను డైలాగ్‌లో జూమ్ చేసి చూడండి మరియు డౌన్‌లోడ్ చేయండి. అంతేకాకుండా PNG విడ్జెట్లు, HTML ఎంబెడ్ కోడ్ మరియు .ics ఎక్స్‌పోర్ట్ అందుబాటులో ఉన్నాయి.'
                    : 'Preview, zoom, switch between, and download all 12 full-month traditional Telugu .webp calendar sheets in a dialog—plus PNG desktop widgets, HTML embed cards, floating mini widget, and .ics export.'}
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="border-t border-[var(--dm-border)] py-16 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="text-sm font-medium text-[var(--dm-text-muted)]">
                  {lang === 'te' ? 'మా గురించి' : 'About'}
                </p>
                <h2
                  className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--dm-text)] sm:text-4xl"
                  style={{ textWrap: 'balance' }}
                >
                  {lang === 'te'
                    ? 'సంప్రదాయ పంచాంగ సమాచారం, ఆధునిక వేగంతో.'
                    : 'Cultural calendar precision in a distraction-free workspace.'}
                </h2>
                <p className="mt-5 text-base leading-relaxed text-[var(--dm-text-muted)]">
                  {lang === 'te'
                    ? 'Daymark 2027 క్యాలెండర్ పబ్లిక్ REST API నుండి సేకరించిన నిజమైన పండుగలు, తిథి వివరాలు మరియు ప్రతి నెల యొక్క పూర్తి .webp క్యాలెండర్ షీట్‌లను ఉపయోగిస్తుంది. API విశ్రాంతిలో ఉన్నా కూడా పూర్తి ఆఫ్‌లైన్ డేటా తక్షణమే లోడ్ అవుతుంది.'
                    : 'Daymark combines the live 2027 REST API feed with an instant local snapshot so every tithi, paksha, Ekadashi, Purnima, Amavasya, major festival, and all 12 full-month .webp calendar sheets are always one click away.'}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[var(--dm-text-muted)]">
                  {lang === 'te'
                    ? 'డేటా మూలం: calendar-2027-rest-api-web-scraped.onrender.com · చిత్రాలు: manatelugucalendar.com'
                    : 'Data source: calendar-2027-rest-api-web-scraped.onrender.com · Sheet images: manatelugucalendar.com'}
                </p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-2 gap-4 sm:gap-6 lg:col-span-6"
              >
                <div className="rounded-2xl border border-[var(--dm-border)] bg-[var(--dm-surface)] p-6">
                  <div className="font-display text-4xl font-extrabold tabular-nums text-[var(--dm-text)]">
                    12
                  </div>
                  <div className="mt-1 text-sm text-[var(--dm-text-muted)]">
                    {lang === 'te' ? 'పూర్తి నెలలు' : 'Months of 2027'}
                  </div>
                </div>
                <div className="rounded-2xl border border-[var(--dm-border)] bg-[var(--dm-surface)] p-6">
                  <div className="font-display text-4xl font-extrabold tabular-nums text-[var(--dm-text)]">
                    {totalDaysCount}
                  </div>
                  <div className="mt-1 text-sm text-[var(--dm-text-muted)]">
                    {lang === 'te' ? 'తిథితో కూడిన రోజులు' : 'Days with tithi details'}
                  </div>
                </div>
                <div className="rounded-2xl border border-[var(--dm-border)] bg-[var(--dm-surface)] p-6">
                  <div
                    className="font-display text-4xl font-extrabold tabular-nums"
                    style={{ color: 'var(--dm-accent)' }}
                  >
                    {totalFestivalsCount}
                  </div>
                  <div className="mt-1 text-sm text-[var(--dm-text-muted)]">
                    {lang === 'te' ? 'పండుగలు & విశేషాలు' : 'Festivals & observances'}
                  </div>
                </div>
                <div className="rounded-2xl border border-[var(--dm-border)] bg-[var(--dm-surface)] p-6">
                  <div className="font-display text-4xl font-extrabold tabular-nums text-[var(--dm-text)]">
                    5 × 2
                  </div>
                  <div className="mt-1 text-sm text-[var(--dm-text-muted)]">
                    {lang === 'te' ? 'రంగు థీమ్‌లు & డార్క్ మోడ్' : 'Accent colors & modes'}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section
          id="contact"
          className="border-t border-[var(--dm-border)] bg-[var(--dm-surface)] py-16 lg:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="text-sm font-medium text-[var(--dm-text-muted)]">
                  {lang === 'te' ? 'సంప్రదించండి' : 'Contact'}
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--dm-text)]">
                  {lang === 'te' ? 'సలహాలు లేదా పండుగల సవరణలు?' : 'Questions or festival suggestions?'}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[var(--dm-text-muted)]">
                  {lang === 'te'
                    ? 'కొత్త ఫీచర్లు, భాషా సవరణలు లేదా స్థానిక పండుగల వివరాల కోసం మాకు సందేశం పంపండి.'
                    : 'Reach out if you spot a regional festival adjustment, want another language added, or have feedback on the widget layouts.'}
                </p>
                <div className="mt-6 space-y-2 text-sm text-[var(--dm-text-muted)]">
                  <div>{makeDateKey(2027, 1, 1)} — {makeDateKey(2027, 12, 31)}</div>
                  <div>hello@daymark2027.app</div>
                </div>
              </div>

              <div className="lg:col-span-7">
                {contactSent ? (
                  <div className="rounded-2xl border border-[var(--dm-border)] bg-[var(--dm-surface-muted)] p-8">
                    <div
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full"
                      style={{ backgroundColor: 'var(--dm-accent)', color: accentTextColor }}
                    >
                      <Check className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold text-[var(--dm-text)]">
                      {lang === 'te' ? 'మీ సందేశం అందింది' : 'Message received'}
                    </h3>
                    <p className="mt-2 text-sm text-[var(--dm-text-muted)]">
                      {lang === 'te'
                        ? `ధన్యవాదాలు, ${contactName}. మీ అభిప్రాయాన్ని పరిశీలించి త్వరలోనే స్పందిస్తాము.`
                        : `Thanks, ${contactName}. We have noted your message locally in this demo session.`}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setContactSent(false);
                        setContactName('');
                        setContactEmail('');
                        setContactMessage('');
                      }}
                      className="btn btn-outline btn-sm mt-5 border-[var(--dm-border)] text-[var(--dm-text)]"
                    >
                      {lang === 'te' ? 'మరొక సందేశం పంపండి' : 'Send another message'}
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleContactSubmit}
                    noValidate
                    className="space-y-4 rounded-2xl border border-[var(--dm-border)] bg-[var(--dm-surface-muted)] p-6 sm:p-8"
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-sm font-medium text-[var(--dm-text)]"
                        >
                          {lang === 'te' ? 'పేరు' : 'Name'}
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder={lang === 'te' ? 'మీ పేరు' : 'Your name'}
                          className="input input-bordered mt-1.5 w-full bg-[var(--dm-surface)] text-[var(--dm-text)] border-[var(--dm-border)] focus:border-[var(--dm-accent)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-sm font-medium text-[var(--dm-text)]"
                        >
                          {lang === 'te' ? 'ఇమెయిల్' : 'Email'}
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="input input-bordered mt-1.5 w-full bg-[var(--dm-surface)] text-[var(--dm-text)] border-[var(--dm-border)] focus:border-[var(--dm-accent)] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-sm font-medium text-[var(--dm-text)]"
                      >
                        {lang === 'te' ? 'సందేశం' : 'Message'}
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder={
                          lang === 'te' ? 'మీ సలహా లేదా ప్రశ్న ఇక్కడ రాయండి...' : 'How can we improve Daymark?'
                        }
                        className="textarea textarea-bordered mt-1.5 w-full bg-[var(--dm-surface)] text-[var(--dm-text)] border-[var(--dm-border)] focus:border-[var(--dm-accent)] focus:outline-none"
                      />
                    </div>
                    {contactError && (
                      <p className="text-xs font-medium text-rose-500">{contactError}</p>
                    )}
                    <button
                      type="submit"
                      className="btn border-0 px-6 font-semibold hover:opacity-95"
                      style={{ backgroundColor: 'var(--dm-accent)', color: accentTextColor }}
                    >
                      {lang === 'te' ? 'సందేశం పంపండి' : 'Send Message'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[var(--dm-border)] bg-[var(--dm-canvas)] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="font-display text-sm font-bold text-[var(--dm-text)]">Daymark · 2027</div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-[var(--dm-text-muted)]">
            <a href="#features" className="hover:text-[var(--dm-text)]">
              {lang === 'te' ? 'ఫీచర్లు' : 'Features'}
            </a>
            <a href="#about" className="hover:text-[var(--dm-text)]">
              {lang === 'te' ? 'గురించి' : 'About'}
            </a>
            <a href="#contact" className="hover:text-[var(--dm-text)]">
              {lang === 'te' ? 'సంప్రదించండి' : 'Contact'}
            </a>
            <span aria-hidden="true">·</span>
            <span>© 2027 Daymark</span>
          </div>
        </div>
      </footer>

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
