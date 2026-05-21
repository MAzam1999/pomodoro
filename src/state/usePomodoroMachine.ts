import { useCallback, useEffect, useRef, useState } from 'react';
import { INITIAL_STATE, transition, getRemainingMs, getProgress } from './machine';
import type { AppState, AppEvent } from './types';
import { TimerEngine } from '../timer/timerEngine';
import { load, appendSession, validateDay, getSessions } from '../storage/sessionLog';
import type { SessionEntry } from '../storage/sessionLog';
import { loadSettings, saveSettings } from '../storage/settings';
import type { Settings } from '../storage/settings';
import { unlockAudio, onTimerComplete } from '../audio/cue';

export function usePomodoroMachine() {
  const [appState, setAppState] = useState<AppState>(INITIAL_STATE);
  const [remainingMs, setRemainingMs] = useState(0);
  const [progress, setProgress] = useState(0);
  const [sessions, setSessions] = useState<SessionEntry[]>([]);
  const [settings, setSettingsState] = useState<Settings>(() => loadSettings());
  const [completionBeat, setCompletionBeat] = useState(0);

  const stateRef = useRef<AppState>(INITIAL_STATE);
  const settingsRef = useRef<Settings>(settings);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  const engine = useRef<TimerEngine | null>(null);

  const focusMs = () => settingsRef.current.focusMinutes * 60 * 1000;
  const breakMs = () => settingsRef.current.breakMinutes * 60 * 1000;

  const handleComplete = useCallback(() => {
    const current = stateRef.current;
    if (current.status !== 'FOCUS' && current.status !== 'BREAK') return;

    const completingType = current.status as 'FOCUS' | 'BREAK';

    onTimerComplete(completingType);

    if (completingType === 'FOCUS') {
      const updated = appendSession('FOCUS', current.targetDurationMs);
      setSessions(updated);
    }

    setCompletionBeat(b => b + 1);

    const result = transition(current, { type: 'COMPLETE' }, focusMs(), breakMs());
    if (!result.ok) return;

    stateRef.current = result.next;
    setAppState(result.next);

    if (result.next.status === 'FOCUS' || result.next.status === 'BREAK') {
      engine.current?.start(result.next.startTimestamp, result.next.targetDurationMs);
      setRemainingMs(result.next.targetDurationMs);
      setProgress(0);
    }
  }, []);

  useEffect(() => {
    setSessions(load());
    engine.current = new TimerEngine(
      (ms) => {
        setRemainingMs(ms);
        const s = stateRef.current;
        if (s.status === 'FOCUS' || s.status === 'BREAK') {
          setProgress(Math.min(1, 1 - ms / s.targetDurationMs));
        }
      },
      handleComplete,
    );

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        validateDay();
        setSessions(getSessions());
        const s = stateRef.current;
        if (s.status === 'FOCUS' || s.status === 'BREAK') {
          const rem = getRemainingMs(s);
          setRemainingMs(rem);
          setProgress(getProgress(s));
          if (rem <= 0) handleComplete();
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      engine.current?.destroy();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [handleComplete]);

  const send = useCallback((event: AppEvent) => {
    if (event.type === 'START') unlockAudio();

    const current = stateRef.current;
    const result = transition(current, event, focusMs(), breakMs());
    if (!result.ok) return;

    const next = result.next;
    stateRef.current = next;
    setAppState(next);

    switch (next.status) {
      case 'IDLE':
        engine.current?.stop();
        setRemainingMs(0);
        setProgress(0);
        break;
      case 'FOCUS':
      case 'BREAK':
        engine.current?.start(next.startTimestamp, next.targetDurationMs);
        setRemainingMs(next.targetDurationMs);
        setProgress(0);
        break;
      case 'PAUSED':
        engine.current?.pause();
        setRemainingMs(next.remainingMs);
        setProgress(1 - next.remainingMs / next.targetDurationMs);
        break;
    }
  }, []);

  const updateSettings = useCallback((next: Settings) => {
    setSettingsState(next);
    settingsRef.current = next;
    saveSettings(next);
  }, []);

  return {
    appState,
    remainingMs,
    progress,
    sessions,
    settings,
    completionBeat,
    send,
    updateSettings,
  };
}
