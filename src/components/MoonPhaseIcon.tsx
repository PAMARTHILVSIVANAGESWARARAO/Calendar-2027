import React from 'react';
import { getMoonInfo } from '../utils/calendarUtils';

interface MoonPhaseIconProps {
  astrologyEn: string;
  size?: number;
  className?: string;
}

export const MoonPhaseIcon: React.FC<MoonPhaseIconProps> = ({
  astrologyEn,
  size = 18,
  className = '',
}) => {
  const { phaseType, labelEn } = getMoonInfo(astrologyEn);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-label={labelEn}
      className={className}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" strokeOpacity="0.85" />
      {phaseType === 'full' && <circle cx="12" cy="12" r="7" fill="currentColor" />}
      {phaseType === 'waxing' && (
        <path d="M12 3a9 9 0 0 1 0 18 4.5 9 0 0 0 0-18Z" fill="currentColor" fillOpacity="0.9" />
      )}
      {phaseType === 'waning' && (
        <path d="M12 3a9 9 0 0 0 0 18 4.5 9 0 0 1 0-18Z" fill="currentColor" fillOpacity="0.9" />
      )}
    </svg>
  );
};
