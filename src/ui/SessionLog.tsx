import type { SessionEntry } from '../storage/sessionLog';

interface Props {
  sessions: SessionEntry[];
}

function formatDuration(ms: number): string {
  const totalSeconds = Math.round(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatTime(epochMs: number): string {
  return new Date(epochMs).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).toLowerCase();
}

export function SessionLog({ sessions }: Props) {
  const focusSessions = sessions.filter((s) => s.type === 'FOCUS');

  return (
    <section className="log" aria-label="Today's completed focus sessions">
      <h2 className="log__heading">Today</h2>
      {focusSessions.length === 0 ? (
        <p className="log__empty">No sessions yet — start your first pomodoro.</p>
      ) : (
        <ul className="log__list">
          {focusSessions.map((entry, i) => (
            <li key={entry.completedAt} className={`log__entry${i === focusSessions.length - 1 ? ' log__entry--new' : ''}`}>
              <span className="log__check" aria-hidden="true">✓</span>
              <span className="log__duration">{formatDuration(entry.durationMs)}</span>
              <span>focus</span>
              <span className="log__time">— {formatTime(entry.completedAt)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
