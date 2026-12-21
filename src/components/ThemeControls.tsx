import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { AccentTheme, Language, ThemeMode } from '../types/calendar';
import { ACCENT_PALETTES } from '../utils/themes';

interface ThemeControlsProps {
  themeMode: ThemeMode;
  onToggleMode: () => void;
  accent: AccentTheme;
  onSelectAccent: (accent: AccentTheme) => void;
  lang: Language;
  compact?: boolean;
}

export const ThemeControls: React.FC<ThemeControlsProps> = ({
  themeMode,
  onToggleMode,
  accent,
  onSelectAccent,
  lang,
  compact = false,
}) => {
  return (
    <div className={`flex items-center ${compact ? 'gap-2' : 'gap-3'}`}>
      <div
        className="flex items-center gap-1.5"
        role="group"
        aria-label={lang === 'te' ? 'రంగు థీమ్ ఎంచుకోండి' : 'Choose accent color'}
      >
        {ACCENT_PALETTES.map((palette) => {
          const isActive = accent === palette.id;
          const swatch = themeMode === 'dark' ? palette.swatchDark : palette.swatchLight;
          return (
            <button
              key={palette.id}
              type="button"
              onClick={() => onSelectAccent(palette.id)}
              title={lang === 'te' ? palette.labelTe : palette.label}
              aria-label={`Select ${palette.label} theme`}
              aria-pressed={isActive}
              className={`rounded-full transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer shrink-0 ${
                compact ? 'h-5 w-5' : 'h-6 w-6'
              } ${isActive ? 'scale-110 ring-2 ring-offset-2 ring-[var(--dm-text)] ring-offset-[var(--dm-surface)]' : 'opacity-75 hover:opacity-100 hover:scale-105'}`}
              style={{ backgroundColor: swatch }}
            />
          );
        })}
      </div>

      <span className="h-4 w-px bg-[var(--dm-border)]" aria-hidden="true" />

      <button
        type="button"
        onClick={onToggleMode}
        aria-label={themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        title={themeMode === 'dark' ? 'Light mode' : 'Dark mode'}
        className={`inline-flex items-center justify-center rounded-lg border border-[var(--dm-border)] bg-[var(--dm-surface)] text-[var(--dm-text)] hover:bg-[var(--dm-surface-muted)] transition-colors cursor-pointer shrink-0 ${
          compact ? 'h-8 w-8' : 'h-9 px-3 gap-1.5 text-xs font-medium'
        }`}
      >
        {themeMode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        {!compact && (
          <span className="whitespace-nowrap">
            {themeMode === 'dark' ? (lang === 'te' ? 'లైట్' : 'Light') : lang === 'te' ? 'డార్క్' : 'Dark'}
          </span>
        )}
      </button>
    </div>
  );
};
