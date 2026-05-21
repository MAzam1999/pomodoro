/// <reference lib="webworker" />
import { WORKER_TICK_MS } from '../config';

let intervalId: ReturnType<typeof setInterval> | null = null;

self.onmessage = (e: MessageEvent<{ cmd: 'start' | 'stop' }>) => {
  if (e.data.cmd === 'start') {
    if (intervalId !== null) return;
    intervalId = setInterval(() => {
      self.postMessage({ type: 'tick' });
    }, WORKER_TICK_MS);
  } else if (e.data.cmd === 'stop') {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }
};
