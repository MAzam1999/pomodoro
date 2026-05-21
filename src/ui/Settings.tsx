import type { Settings } from '../storage/settings';
import { MIN_DURATION_MINUTES, MAX_DURATION_MINUTES } from '../config';

interface Props {
  settings: Settings;
  disabled: boolean;
  onChange: (next: Settings) => void;
}

export function Settings({ settings, disabled, onChange }: Props) {
  const handleFocus = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseInt(e.target.value, 10);
    if (isNaN(v)) return;
    const clamped = Math.min(MAX_DURATION_MINUTES, Math.max(MIN_DURATION_MINUTES, v));
    onChange({ ...settings, focusMinutes: clamped });
  };

  const handleBreak = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseInt(e.target.value, 10);
    if (isNaN(v)) return;
    const clamped = Math.min(MAX_DURATION_MINUTES, Math.max(MIN_DURATION_MINUTES, v));
    onChange({ ...settings, breakMinutes: clamped });
  };

  return (
    <div className="settings" role="group" aria-label="Timer settings">
      <div className="settings__field">
        <label className="settings__label" htmlFor="focus-duration">Focus</label>
        <input
          id="focus-duration"
          className="settings__input"
          type="number"
          min={MIN_DURATION_MINUTES}
          max={MAX_DURATION_MINUTES}
          step={1}
          value={settings.focusMinutes}
          onChange={handleFocus}
          disabled={disabled}
          aria-label="Focus duration in minutes"
        />
        <span className="settings__unit">min</span>
      </div>
      <div className="settings__field">
        <label className="settings__label" htmlFor="break-duration">Break</label>
        <input
          id="break-duration"
          className="settings__input"
          type="number"
          min={MIN_DURATION_MINUTES}
          max={MAX_DURATION_MINUTES}
          step={1}
          value={settings.breakMinutes}
          onChange={handleBreak}
          disabled={disabled}
          aria-label="Break duration in minutes"
        />
        <span className="settings__unit">min</span>
      </div>
    </div>
  );
}
