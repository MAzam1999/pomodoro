import type { AppState } from '../state/types';

const LABELS: Record<string, string> = {
  IDLE: 'Ready',
  FOCUS: 'Focus',
  BREAK: 'Break',
  PAUSED: 'Paused',
};

interface Props {
  state: AppState;
}

export function StateLabel({ state }: Props) {
  const label = LABELS[state.status] ?? state.status;
  const isPaused = state.status === 'PAUSED';

  return (
    <div className="state-label" aria-live="polite" aria-atomic="true">
      <span className="state-label__dot" aria-hidden="true" />
      {label}
      {isPaused && (
        <span className="state-label__paused-badge">PAUSED</span>
      )}
    </div>
  );
}
