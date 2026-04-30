import { GoblinSignal } from '../types/signal.js';

export class SignalStore {
  private readonly signals: GoblinSignal[] = [];

  constructor(private readonly maxItems: number) {}

  add(signal: GoblinSignal): void {
    this.signals.unshift(signal);

    if (this.signals.length > this.maxItems) {
      this.signals.length = this.maxItems;
    }
  }

  list(limit = 50): GoblinSignal[] {
    return this.signals.slice(0, limit);
  }

  latest(): GoblinSignal | null {
    return this.signals[0] ?? null;
  }
}
