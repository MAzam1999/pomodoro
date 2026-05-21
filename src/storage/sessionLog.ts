import { STORAGE_KEY_LOG } from '../config';
import type { TimerType } from '../state/types';

export interface SessionEntry {
  type: TimerType;
  completedAt: number;
  durationMs: number;
}

interface StoredLog {
  date: string;
  sessions: SessionEntry[];
}

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function isValidLog(val: unknown): val is StoredLog {
  if (typeof val !== 'object' || val === null) return false;
  const v = val as Record<string, unknown>;
  if (typeof v.date !== 'string') return false;
  if (!Array.isArray(v.sessions)) return false;
  return v.sessions.every(
    (s) =>
      typeof s === 'object' &&
      s !== null &&
      (s as Record<string, unknown>).type === 'FOCUS' &&
      typeof (s as Record<string, unknown>).completedAt === 'number' &&
      typeof (s as Record<string, unknown>).durationMs === 'number',
  );
}

function readRaw(): StoredLog | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LOG);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (isValidLog(parsed)) return parsed;
    return null;
  } catch {
    return null;
  }
}

function write(log: StoredLog) {
  try {
    localStorage.setItem(STORAGE_KEY_LOG, JSON.stringify(log));
  } catch {
    // quota exceeded or unavailable — caller holds in-memory copy
  }
}

let inMemoryLog: StoredLog = { date: todayISO(), sessions: [] };

export function validateDay(): boolean {
  const today = todayISO();
  if (inMemoryLog.date !== today) {
    inMemoryLog = { date: today, sessions: [] };
    try { localStorage.removeItem(STORAGE_KEY_LOG); } catch { /* noop */ }
    return true;
  }
  return false;
}

export function load(): SessionEntry[] {
  const today = todayISO();
  const stored = readRaw();
  if (!stored || stored.date !== today) {
    inMemoryLog = { date: today, sessions: [] };
    try { localStorage.removeItem(STORAGE_KEY_LOG); } catch { /* noop */ }
  } else {
    inMemoryLog = stored;
  }
  return [...inMemoryLog.sessions];
}

export function appendSession(type: TimerType, durationMs: number): SessionEntry[] {
  validateDay();
  const entry: SessionEntry = { type, completedAt: Date.now(), durationMs };
  inMemoryLog.sessions.push(entry);
  write(inMemoryLog);
  return [...inMemoryLog.sessions];
}

export function getSessions(): SessionEntry[] {
  return [...inMemoryLog.sessions];
}

export function clear(): void {
  inMemoryLog = { date: todayISO(), sessions: [] };
  try { localStorage.removeItem(STORAGE_KEY_LOG); } catch { /* noop */ }
}
