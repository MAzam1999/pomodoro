import '../styles/app.css';
import { usePomodoroMachine } from '../state/usePomodoroMachine';
import { TimerDisplay } from './TimerDisplay';
import { StateLabel } from './StateLabel';
import { Controls } from './Controls';
import { Settings } from './Settings';
import { SessionLog } from './SessionLog';

export function App() {
  const { appState, remainingMs, progress, sessions, settings, completionBeat, send, updateSettings } = usePomodoroMachine();

  const isRunning = appState.status === 'FOCUS' || appState.status === 'BREAK';
  const pausedFrom = appState.status === 'PAUSED' ? appState.pausedFrom : undefined;

  return (
    <div
      className="app"
      data-state={appState.status}
      data-paused-from={pausedFrom}
    >
      <main className="card">
        <StateLabel state={appState} />
        <TimerDisplay
          remainingMs={remainingMs}
          progress={progress}
          completionBeat={completionBeat}
        />
        <Controls state={appState} send={send} />
        <Settings
          settings={settings}
          disabled={isRunning}
          onChange={updateSettings}
        />
      </main>

      <SessionLog sessions={sessions} />
    </div>
  );
}
