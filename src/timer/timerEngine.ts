type TickHandler = (remainingMs: number) => void;
type CompleteHandler = () => void;

interface EngineState {
  startTimestamp: number;
  targetDurationMs: number;
}

export class TimerEngine {
  private worker: Worker | null = null;
  private engineState: EngineState | null = null;
  private onTick: TickHandler;
  private onComplete: CompleteHandler;
  private completed = false;

  constructor(onTick: TickHandler, onComplete: CompleteHandler) {
    this.onTick = onTick;
    this.onComplete = onComplete;
  }

  private ensureWorker() {
    if (this.worker) return;
    this.worker = new Worker(new URL('./timerWorker.ts', import.meta.url), { type: 'module' });
    this.worker.onmessage = () => this.handleTick();
  }

  private handleTick() {
    if (!this.engineState || this.completed) return;
    const { startTimestamp, targetDurationMs } = this.engineState;
    const remaining = targetDurationMs - (Date.now() - startTimestamp);
    if (remaining <= 0) {
      this.completed = true;
      this.worker?.postMessage({ cmd: 'stop' });
      this.onTick(0);
      this.onComplete();
    } else {
      this.onTick(remaining);
    }
  }

  start(startTimestamp: number, targetDurationMs: number) {
    this.ensureWorker();
    this.engineState = { startTimestamp, targetDurationMs };
    this.completed = false;
    this.worker?.postMessage({ cmd: 'start' });
    this.handleTick();
  }

  resume(startTimestamp: number, targetDurationMs: number) {
    this.start(startTimestamp, targetDurationMs);
  }

  pause() {
    this.worker?.postMessage({ cmd: 'stop' });
  }

  stop() {
    this.worker?.postMessage({ cmd: 'stop' });
    this.engineState = null;
    this.completed = false;
  }

  recompute(): number {
    if (!this.engineState) return 0;
    return Math.max(0, this.engineState.targetDurationMs - (Date.now() - this.engineState.startTimestamp));
  }

  destroy() {
    this.worker?.terminate();
    this.worker = null;
    this.engineState = null;
  }
}
