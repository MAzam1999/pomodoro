export type TimerType = 'FOCUS' | 'BREAK';

export type AppState =
  | { status: 'IDLE' }
  | { status: 'FOCUS'; startTimestamp: number; targetDurationMs: number }
  | { status: 'BREAK'; startTimestamp: number; targetDurationMs: number }
  | { status: 'PAUSED'; pausedFrom: TimerType; remainingMs: number; targetDurationMs: number };

export type AppEvent =
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'RESET' }
  | { type: 'SKIP' }
  | { type: 'COMPLETE' };

export type TransitionError = { ok: false; reason: string };
export type TransitionSuccess = { ok: true; next: AppState };
export type TransitionResult = TransitionSuccess | TransitionError;
