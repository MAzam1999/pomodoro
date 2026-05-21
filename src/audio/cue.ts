import type { TimerType } from '../state/types';

let ctx: AudioContext | null = null;

export function unlockAudio() {
  if (ctx) return;
  try {
    ctx = new AudioContext();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  } catch {
    ctx = null;
  }
}

function playTone(frequency: number, startTime: number, duration: number, gain: number) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.connect(env);
  env.connect(ctx.destination);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(frequency, startTime);
  env.gain.setValueAtTime(0, startTime);
  env.gain.linearRampToValueAtTime(gain, startTime + 0.01);
  env.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

export function onTimerComplete(type: TimerType) {
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().then(() => playCompletion(type)).catch(() => {});
    return;
  }
  playCompletion(type);
}

function playCompletion(type: TimerType) {
  if (!ctx) return;
  const now = ctx.currentTime;
  if (type === 'FOCUS') {
    // Focus done → going to break: lower, softer descending cue
    playTone(660, now, 0.3, 0.25);
    playTone(528, now + 0.18, 0.4, 0.2);
  } else {
    // Break done → going to focus: higher, energetic ascending cue
    playTone(528, now, 0.2, 0.2);
    playTone(660, now + 0.14, 0.2, 0.25);
    playTone(880, now + 0.28, 0.35, 0.3);
  }
}
