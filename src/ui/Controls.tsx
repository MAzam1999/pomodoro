import type { AppState, AppEvent } from '../state/types';

interface Props {
  state: AppState;
  send: (event: AppEvent) => void;
}

export function Controls({ state, send }: Props) {
  const { status } = state;

  return (
    <div className="controls">
      {status === 'IDLE' && (
        <button className="btn btn--primary" onClick={() => send({ type: 'START' })}>
          Start
        </button>
      )}

      {(status === 'FOCUS' || status === 'BREAK') && (
        <>
          <button className="btn btn--primary" onClick={() => send({ type: 'PAUSE' })}>
            Pause
          </button>
          <button className="btn btn--secondary" onClick={() => send({ type: 'SKIP' })} aria-label="Skip to next interval">
            Skip
          </button>
          <button className="btn btn--secondary" onClick={() => send({ type: 'RESET' })} aria-label="Reset timer">
            Reset
          </button>
        </>
      )}

      {status === 'PAUSED' && (
        <>
          <button className="btn btn--primary" onClick={() => send({ type: 'RESUME' })}>
            Resume
          </button>
          <button className="btn btn--secondary" onClick={() => send({ type: 'RESET' })} aria-label="Reset timer">
            Reset
          </button>
        </>
      )}
    </div>
  );
}
