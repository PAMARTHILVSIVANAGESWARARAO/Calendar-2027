import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { AccentTheme, Language } from '../types/calendar';

interface NamePromptModalProps {
  isOpen: boolean;
  initialName?: string;
  lang: Language;
  accent?: AccentTheme;
  onClose: () => void;
  onConfirm: (name: string) => void;
}

export const NamePromptModal: React.FC<NamePromptModalProps> = ({
  isOpen,
  initialName = '',
  lang,
  accent = 'crimson',
  onClose,
  onConfirm,
}) => {
  const accentInk = accent === 'amber' ? '#14171f' : '#ffffff';
  const [name, setName] = useState(initialName);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setName(initialName);
      setError('');
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen, initialName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (!cleaned) {
      setError(lang === 'te' ? 'దయచేసి మీ పేరును నమోదు చేయండి.' : 'Please enter your name to continue.');
      return;
    }
    onConfirm(cleaned);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="name-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="name-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            key="name-modal-card"
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="w-full max-w-md rounded-2xl border border-[var(--dm-border)] bg-[var(--dm-surface)] p-6 sm:p-8 shadow-2xl"
          >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="name-modal-title"
              className="font-display text-2xl font-bold tracking-tight text-[var(--dm-text)]"
            >
              {initialName
                ? lang === 'te'
                  ? 'మీ పేరును మార్చండి'
                  : 'Update your name'
                : lang === 'te'
                ? '2027 క్యాలెండర్‌లోకి స్వాగతం'
                : 'Before we open 2027'}
            </h2>
            <p className="mt-2 text-sm text-[var(--dm-text-muted)]">
              {lang === 'te'
                ? 'మీ పేరు మీ బ్రౌజర్‌లో మాత్రమే సేవ్ అవుతుంది. తర్వాతిసారి నేరుగా క్యాలెండర్ తెరుచుకుంటుంది.'
                : 'Saved privately in your browser so your calendar opens directly next time.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="btn btn-ghost btn-sm btn-circle shrink-0 text-[var(--dm-text-muted)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="daymark-name-input"
              className="block text-sm font-medium text-[var(--dm-text)]"
            >
              {lang === 'te' ? 'మీ పేరు' : 'Your name'}
            </label>
            <input
              ref={inputRef}
              id="daymark-name-input"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder={lang === 'te' ? 'ఉదా: శివ' : 'e.g., Siva'}
              maxLength={40}
              className="input input-bordered mt-2 w-full bg-[var(--dm-surface-muted)] text-[var(--dm-text)] border-[var(--dm-border)] focus:border-[var(--dm-accent)] focus:outline-none"
            />
            {error && <p className="mt-1.5 text-xs font-medium text-rose-500">{error}</p>}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost font-medium text-[var(--dm-text-muted)]"
            >
              {lang === 'te' ? 'రద్దు' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="btn border-0 font-semibold hover:opacity-95"
              style={{
                backgroundColor: 'var(--dm-accent)',
                color: accentInk,
              }}
            >
              <span>{lang === 'te' ? 'క్యాలెండర్ తెరవండి' : 'Open Calendar'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
