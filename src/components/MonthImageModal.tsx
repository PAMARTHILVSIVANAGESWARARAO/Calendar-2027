import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  ImageOff,
  Loader2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AccentTheme, Language, MonthData } from '../types/calendar';
import { downloadCalendarImage, getMonthImageFilename } from '../utils/exportUtils';
import { MONTH_NAMES, MONTH_SHORT } from '../utils/themes';

interface MonthImageModalProps {
  isOpen: boolean;
  months: MonthData[];
  activeMonthId: number;
  onChangeMonth: (monthId: number) => void;
  lang: Language;
  accent: AccentTheme;
  onClose: () => void;
}

export const MonthImageModal: React.FC<MonthImageModalProps> = ({
  isOpen,
  months,
  activeMonthId,
  onChangeMonth,
  lang,
  accent,
  onClose,
}) => {
  const [isZoomed, setIsZoomed] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [hasImageError, setHasImageError] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const [downloadState, setDownloadState] = useState<'idle' | 'loading' | 'done' | 'fallback'>('idle');

  const accentInk = accent === 'amber' ? '#14171f' : '#ffffff';
  const activeMonth = months.find((m) => m.id === activeMonthId) ?? months[0];
  const monthNameEn = MONTH_NAMES.en[(activeMonth?.id ?? 1) - 1] ?? 'January';
  const monthNameDisplay = MONTH_NAMES[lang][(activeMonth?.id ?? 1) - 1] ?? monthNameEn;
  const imageUrl = activeMonth?.image?.trim() ?? '';
  const downloadFilename = getMonthImageFilename(monthNameEn, 2027);

  // Reset image/download feedback when month changes or modal reopens
  useEffect(() => {
    setIsImageLoading(Boolean(imageUrl));
    setHasImageError(false);
    setDownloadState('idle');
    setIsZoomed(false);
  }, [activeMonthId, imageUrl, isOpen, retryToken]);

  // Lock page scroll while modal is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Modal keyboard controls: Escape closes, Left/Right switches months
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.stopPropagation();
        onChangeMonth(activeMonthId >= 12 ? 1 : activeMonthId + 1);
      } else if (e.key === 'ArrowLeft') {
        e.stopPropagation();
        onChangeMonth(activeMonthId <= 1 ? 12 : activeMonthId - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, activeMonthId, onChangeMonth, onClose]);

  const handleStepMonth = (delta: number) => {
    const next = activeMonthId + delta;
    if (next < 1) onChangeMonth(12);
    else if (next > 12) onChangeMonth(1);
    else onChangeMonth(next);
  };

  const handleDownload = async () => {
    if (!imageUrl || downloadState === 'loading') return;
    setDownloadState('loading');
    const result = await downloadCalendarImage(imageUrl, monthNameEn, 2027);
    if (result === 'downloaded') {
      setDownloadState('done');
      window.setTimeout(() => {
        setDownloadState((prev) => (prev === 'done' ? 'idle' : prev));
      }, 2600);
    } else {
      setDownloadState('fallback');
    }
  };

  const displayImageSrc =
    imageUrl && retryToken > 0
      ? `${imageUrl}${imageUrl.includes('?') ? '&' : '?'}r=${retryToken}`
      : imageUrl;

  return (
    <AnimatePresence>
      {isOpen && activeMonth && (
        <motion.div
          key="month-image-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-5 backdrop-blur-xs no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="month-image-modal-title"
          onClick={onClose}
        >
          <motion.div
            key="month-image-modal-card"
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[var(--dm-border)] bg-[var(--dm-surface)] shadow-2xl"
          >
            {/* Header Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dm-border)] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => handleStepMonth(-1)}
                  aria-label={lang === 'te' ? 'మునుపటి నెల' : 'Previous month sheet'}
                  className="btn btn-ghost btn-sm btn-circle text-[var(--dm-text-muted)] hover:text-[var(--dm-text)] shrink-0"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="min-w-0">
                  <h2
                    id="month-image-modal-title"
                    className="truncate font-display text-base sm:text-lg font-extrabold tracking-tight text-[var(--dm-text)]"
                  >
                    {monthNameDisplay} 2027
                  </h2>
                  <p className="truncate text-[11px] text-[var(--dm-text-subtle)]">
                    {lang === 'te'
                      ? 'పూర్తి నెల సంప్రదాయ క్యాలెండర్ షీట్ (.webp)'
                      : 'Full-month traditional calendar sheet (.webp)'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleStepMonth(1)}
                  aria-label={lang === 'te' ? 'తదుపరి నెల' : 'Next month sheet'}
                  className="btn btn-ghost btn-sm btn-circle text-[var(--dm-text-muted)] hover:text-[var(--dm-text)] shrink-0"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsZoomed((z) => !z)}
                  disabled={!imageUrl || hasImageError}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--dm-border)] bg-[var(--dm-surface-muted)] px-3 text-xs font-semibold text-[var(--dm-text)] hover:border-[var(--dm-accent)] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  {isZoomed ? (
                    <>
                      <ZoomOut className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{lang === 'te' ? 'ఫిట్' : 'Fit'}</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{lang === 'te' ? 'జూమ్' : 'Zoom'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={!imageUrl || downloadState === 'loading'}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold shadow-xs hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  style={{ backgroundColor: 'var(--dm-accent)', color: accentInk }}
                >
                  {downloadState === 'loading' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : downloadState === 'done' ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {downloadState === 'loading'
                      ? lang === 'te'
                        ? 'సిద్ధమవుతోంది...'
                        : 'Saving...'
                      : downloadState === 'done'
                      ? lang === 'te'
                        ? 'డౌన్‌లోడ్ అయింది'
                        : 'Saved'
                      : lang === 'te'
                      ? 'డౌన్‌లోడ్ (.webp)'
                      : 'Download .webp'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label={lang === 'te' ? 'మూసివేయండి' : 'Close dialog'}
                  className="btn btn-ghost btn-sm btn-square text-[var(--dm-text-muted)] hover:text-[var(--dm-text)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 12-Month Quick Strip */}
            <div
              className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-[var(--dm-border)] bg-[var(--dm-surface-muted)] px-4 py-2 dm-scroll"
              role="tablist"
              aria-label={lang === 'te' ? 'నెలల చిత్రం ఎంచుకోండి' : 'Switch calendar sheet month'}
            >
              {MONTH_SHORT[lang].map((label, idx) => {
                const mm = idx + 1;
                const active = mm === activeMonth.id;
                return (
                  <button
                    key={mm}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onChangeMonth(mm)}
                    className={`shrink-0 rounded-md px-2.5 py-1 text-xs transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'font-bold shadow-xs'
                        : 'font-medium text-[var(--dm-text-muted)] hover:text-[var(--dm-text)] hover:bg-[var(--dm-surface)]/70'
                    }`}
                    style={
                      active ? { backgroundColor: 'var(--dm-accent)', color: accentInk } : undefined
                    }
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Inline CORS Fallback Notice */}
            {downloadState === 'fallback' && imageUrl && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--dm-border)] bg-[var(--dm-accent-soft)] px-4 py-2.5 text-xs text-[var(--dm-text)]">
                <span>
                  {lang === 'te'
                    ? 'ఈ చిత్రాన్ని నేరుగా డౌన్‌లోడ్ చేయడానికి బ్రౌజర్ అనుమతించలేదు. కొత్త ట్యాబ్‌లో తెరిచి సేవ్ చేయండి.'
                    : 'Direct file saving was blocked by the image host. Open the original image to save it.'}
                </span>
                <a
                  href={imageUrl}
                  download={downloadFilename}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold hover:underline whitespace-nowrap"
                  style={{ color: 'var(--dm-accent)' }}
                >
                  <span>{lang === 'te' ? 'చిత్రాన్ని తెరవండి' : 'Open original .webp'}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}

            {/* Main Scrollable Image Viewport */}
            <div className="relative flex-1 overflow-auto bg-[var(--dm-canvas)] p-4 sm:p-6 dm-scroll">
              {!imageUrl || hasImageError ? (
                <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-xl border border-[var(--dm-border)] bg-[var(--dm-surface)] p-8 text-center">
                  <ImageOff className="h-8 w-8 text-[var(--dm-text-subtle)]" />
                  <h3 className="mt-3 font-display text-sm font-bold text-[var(--dm-text)]">
                    {lang === 'te'
                      ? `${monthNameDisplay} 2027 చిత్రం లోడ్ కాలేదు`
                      : `Couldn't load the ${monthNameEn} 2027 image`}
                  </h3>
                  <p className="mt-1.5 max-w-sm text-xs text-[var(--dm-text-muted)]">
                    {lang === 'te'
                      ? 'నెట్‌వర్క్ సమస్య ఉండవచ్చు లేదా మూల సైట్ అందుబాటులో లేకపోవచ్చు.'
                      : 'The remote image host may be temporarily unavailable or blocked in this browser.'}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                    {imageUrl && (
                      <>
                        <button
                          type="button"
                          onClick={() => setRetryToken((t) => t + 1)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--dm-border)] bg-[var(--dm-surface-muted)] px-3.5 text-xs font-semibold text-[var(--dm-text)] hover:border-[var(--dm-accent)] cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>{lang === 'te' ? 'మళ్ళీ ప్రయత్నించండి' : 'Retry'}</span>
                        </button>
                        <a
                          href={imageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold hover:opacity-95"
                          style={{ backgroundColor: 'var(--dm-accent)', color: accentInk }}
                        >
                          <span>{lang === 'te' ? 'మూల లింక్ తెరవండి' : 'Open original'}</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div
                  className={`mx-auto flex justify-center ${
                    isZoomed ? 'min-w-[920px] items-start' : 'min-h-full items-center'
                  }`}
                >
                  <div className="relative overflow-hidden rounded-xl border border-[var(--dm-border)] bg-white shadow-lg">
                    {isImageLoading && (
                      <div className="absolute inset-0 z-10 flex min-h-[260px] flex-col items-center justify-center gap-2 bg-white/90 text-slate-600">
                        <Loader2 className="h-6 w-6 animate-spin" style={{ color: 'var(--dm-accent)' }} />
                        <span className="text-xs font-medium">
                          {lang === 'te' ? 'క్యాలెండర్ చిత్రం లోడ్ అవుతోంది...' : 'Loading calendar sheet...'}
                        </span>
                      </div>
                    )}
                    <motion.img
                      key={`${activeMonth.id}-${retryToken}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: isImageLoading ? 0 : 1 }}
                      transition={{ duration: 0.22 }}
                      src={displayImageSrc}
                      alt={`${monthNameEn} 2027 traditional Telugu monthly calendar sheet with daily tithis, nakshatras, and festivals`}
                      referrerPolicy="no-referrer"
                      onLoad={() => setIsImageLoading(false)}
                      onError={() => {
                        setIsImageLoading(false);
                        setHasImageError(true);
                      }}
                      onClick={() => setIsZoomed((z) => !z)}
                      className={`block select-none transition-all duration-200 ${
                        isZoomed
                          ? 'w-[1080px] max-w-none cursor-zoom-out'
                          : 'max-h-[70vh] w-auto max-w-full cursor-zoom-in object-contain'
                      }`}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--dm-border)] bg-[var(--dm-surface)] px-4 py-2.5 text-[11px] text-[var(--dm-text-subtle)] sm:px-5">
              <div className="flex flex-wrap items-center gap-2">
                <span>
                  {lang === 'te' ? 'చిత్ర మూలం:' : 'Image source:'}{' '}
                  <span className="font-medium text-[var(--dm-text-muted)]">
                    manatelugucalendar.com
                  </span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="hidden sm:inline">
                  {lang === 'te'
                    ? 'క్లిక్ చేసి జూమ్ చేయండి · ←/→ నెల · Esc మూసివేయి'
                    : 'Click image to zoom · ←/→ switch month · Esc close'}
                </span>
              </div>

              {imageUrl && (
                <a
                  href={imageUrl}
                  download={downloadFilename}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[var(--dm-text-muted)] hover:text-[var(--dm-text)] hover:underline"
                >
                  <span>{lang === 'te' ? 'కొత్త ట్యాబ్‌లో తెరవండి' : 'Open in new tab'}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
