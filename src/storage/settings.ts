import { STORAGE_KEY_SETTINGS, DEFAULT_FOCUS_MINUTES, DEFAULT_BREAK_MINUTES, MIN_DURATION_MINUTES, MAX_DURATION_MINUTES } from '../config';

export interface Settings {
  focusMinutes: number;
  breakMinutes: number;
}

function clamp(val: number): number {
  return Math.min(MAX_DURATION_MINUTES, Math.max(MIN_DURATION_MINUTES, Math.round(val)));
}

function isValidSettings(val: unknown): val is Settings {
  if (typeof val !== 'object' || val === null) return false;
  const v = val as Record<string, unknown>;
  return typeof v.focusMinutes === 'number' && typeof v.breakMinutes === 'number';
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!raw) return { focusMinutes: DEFAULT_FOCUS_MINUTES, breakMinutes: DEFAULT_BREAK_MINUTES };
    const parsed: unknown = JSON.parse(raw);
    if (!isValidSettings(parsed)) return { focusMinutes: DEFAULT_FOCUS_MINUTES, breakMinutes: DEFAULT_BREAK_MINUTES };
    return { focusMinutes: clamp(parsed.focusMinutes), breakMinutes: clamp(parsed.breakMinutes) };
  } catch {
    return { focusMinutes: DEFAULT_FOCUS_MINUTES, breakMinutes: DEFAULT_BREAK_MINUTES };
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  } catch { /* noop */ }
}
