import { useEffect, useRef } from 'react';

interface Props {
  remainingMs: number;
  progress: number;
  completionBeat: number;
}

function formatTime(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const R = 110;
const CIRCUMFERENCE = 2 * Math.PI * R;
const SIZE = 260;

export function TimerDisplay({ remainingMs, progress, completionBeat }: Props) {
  const digitsRef = useRef<HTMLDivElement>(null);
  const prevBeat = useRef(completionBeat);

  useEffect(() => {
    if (completionBeat !== prevBeat.current) {
      prevBeat.current = completionBeat;
      const el = digitsRef.current;
      if (!el) return;
      el.classList.remove('timer-digits--beat');
      void el.offsetWidth;
      el.classList.add('timer-digits--beat');
    }
  }, [completionBeat]);

  const dashOffset = CIRCUMFERENCE * (1 - progress);

  return (
    <div className="progress-ring">
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
        <circle
          className="progress-ring__track"
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          strokeWidth={8}
        />
        <circle
          className="progress-ring__fill"
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          strokeWidth={8}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <div className="progress-ring__timer">
        <div
          ref={digitsRef}
          className="timer-digits"
          role="timer"
          aria-label={`${formatTime(remainingMs)} remaining`}
        >
          {formatTime(remainingMs)}
        </div>
      </div>
    </div>
  );
}
