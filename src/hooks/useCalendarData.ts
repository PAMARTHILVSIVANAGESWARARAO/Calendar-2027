import { useCallback, useEffect, useState } from 'react';
import fallbackData from '../data/calendar2027.json';
import { MonthData } from '../types/calendar';
import { CALENDAR_API_URL } from '../utils/calendarUtils';

const CACHE_KEY = 'daymark_calendar_2027_cache_v1';
const CACHE_TIME_KEY = 'daymark_calendar_2027_synced_at';

function isValidMonthArray(data: unknown): data is MonthData[] {
  return (
    Array.isArray(data) &&
    data.length === 12 &&
    data.every(
      (m) =>
        m &&
        typeof m.id === 'number' &&
        Array.isArray(m.daily_details) &&
        m.daily_details.length >= 28
    )
  );
}

const fallbackMonths = fallbackData as MonthData[];
const fallbackImageById = new Map<number, string>(
  fallbackMonths.map((m) => [m.id, m.image])
);

function normalizeMonthImages(months: MonthData[]): MonthData[] {
  return months.map((m) => ({
    ...m,
    image: m.image && m.image.trim().length > 0 ? m.image : fallbackImageById.get(m.id) ?? '',
  }));
}

export function useCalendarData() {
  const [months, setMonths] = useState<MonthData[]>(() => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (isValidMonthArray(parsed)) return normalizeMonthImages(parsed);
      }
    } catch {
      // Fall back to bundled snapshot
    }
    return fallbackMonths;
  });

  const [source, setSource] = useState<'local' | 'live'>(() => {
    try {
      return localStorage.getItem(CACHE_TIME_KEY) ? 'live' : 'local';
    } catch {
      return 'local';
    }
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(() => {
    try {
      return localStorage.getItem(CACHE_TIME_KEY);
    } catch {
      return null;
    }
  });

  const syncFromApi = useCallback(async (quiet = false) => {
    setIsSyncing(true);
    if (!quiet) setSyncMessage(null);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 9000);
    try {
      const res = await fetch(CALENDAR_API_URL, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (isValidMonthArray(data)) {
        const normalized = normalizeMonthImages(data);
        setMonths(normalized);
        setSource('live');
        const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setLastSyncedAt(ts);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(normalized));
          localStorage.setItem(CACHE_TIME_KEY, ts);
        } catch {
          // Ignore quota errors
        }
        if (!quiet) setSyncMessage('Synced latest 2027 data from API.');
      } else {
        throw new Error('Unexpected payload format');
      }
    } catch {
      if (!quiet) {
        setSyncMessage('API is currently resting; showing complete offline 2027 dataset.');
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsSyncing(false);
    }
  }, []);

  // Attempt one quiet background refresh on mount so live API stays fresh if reachable
  useEffect(() => {
    syncFromApi(true);
  }, [syncFromApi]);

  return {
    months,
    source,
    isSyncing,
    syncMessage,
    lastSyncedAt,
    syncFromApi,
    clearSyncMessage: () => setSyncMessage(null),
  };
}
