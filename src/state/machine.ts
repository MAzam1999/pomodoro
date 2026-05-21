import type { AppState, AppEvent, TransitionResult } from './types';

export const INITIAL_STATE: AppState = { status: 'IDLE' };

export function transition(
  state: AppState,
  event: AppEvent,
  focusDurationMs: number,
  breakDurationMs: number,
): TransitionResult {
  const { status } = state;

  switch (event.type) {
    case 'START':
      if (status === 'IDLE') {
        return { ok: true, next: { status: 'FOCUS', startTimestamp: Date.now(), targetDurationMs: focusDurationMs } };
      }
      break;

    case 'PAUSE':
      if (status === 'FOCUS') {
        const remaining = Math.max(0, state.targetDurationMs - (Date.now() - state.startTimestamp));
        return { ok: true, next: { status: 'PAUSED', pausedFrom: 'FOCUS', remainingMs: remaining, targetDurationMs: state.targetDurationMs } };
      }
      if (status === 'BREAK') {
        const remaining = Math.max(0, state.targetDurationMs - (Date.now() - state.startTimestamp));
        return { ok: true, next: { status: 'PAUSED', pausedFrom: 'BREAK', remainingMs: remaining, targetDurationMs: state.targetDurationMs } };
      }
      break;

    case 'RESUME':
      if (status === 'PAUSED') {
        const startTimestamp = Date.now() - (state.targetDurationMs - state.remainingMs);
        if (state.pausedFrom === 'FOCUS') {
          return { ok: true, next: { status: 'FOCUS', startTimestamp, targetDurationMs: state.targetDurationMs } };
        }
        return { ok: true, next: { status: 'BREAK', startTimestamp, targetDurationMs: state.targetDurationMs } };
      }
      break;

    case 'RESET':
      if (status !== 'IDLE') {
        return { ok: true, next: INITIAL_STATE };
      }
      break;

    case 'SKIP':
      if (status === 'FOCUS') {
        return { ok: true, next: { status: 'BREAK', startTimestamp: Date.now(), targetDurationMs: breakDurationMs } };
      }
      if (status === 'BREAK') {
        return { ok: true, next: { status: 'FOCUS', startTimestamp: Date.now(), targetDurationMs: focusDurationMs } };
      }
      break;

    case 'COMPLETE':
      if (status === 'FOCUS') {
        return { ok: true, next: { status: 'BREAK', startTimestamp: Date.now(), targetDurationMs: breakDurationMs } };
      }
      if (status === 'BREAK') {
        return { ok: true, next: { status: 'FOCUS', startTimestamp: Date.now(), targetDurationMs: focusDurationMs } };
      }
      break;
  }

  return { ok: false, reason: `Invalid transition: ${status} + ${event.type}` };
}

export function getRemainingMs(state: AppState): number {
  if (state.status === 'FOCUS' || state.status === 'BREAK') {
    return Math.max(0, state.targetDurationMs - (Date.now() - state.startTimestamp));
  }
  if (state.status === 'PAUSED') {
    return state.remainingMs;
  }
  return 0;
}

export function getProgress(state: AppState): number {
  if (state.status === 'FOCUS' || state.status === 'BREAK') {
    const elapsed = Date.now() - state.startTimestamp;
    return Math.min(1, elapsed / state.targetDurationMs);
  }
  if (state.status === 'PAUSED') {
    return Math.min(1, 1 - state.remainingMs / state.targetDurationMs);
  }
  return 0;
}
