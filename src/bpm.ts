export interface TapResult {
  bpm: number | null;
  tapCount: number;
  confidence: number; // 0–1, based on interval consistency
}

export class BPMCalculator {
  private readonly maxTaps = 8;
  private readonly resetDelayMs = 3000;

  private taps: number[] = [];
  private resetTimer: ReturnType<typeof setTimeout> | null = null;

  onReset?: () => void;

  tap(): TapResult {
    const now = performance.now();

    if (this.resetTimer !== null) {
      clearTimeout(this.resetTimer);
    }

    this.taps.push(now);

    if (this.taps.length > this.maxTaps) {
      this.taps.shift();
    }

    this.resetTimer = setTimeout(() => {
      this.reset();
      this.onReset?.();
    }, this.resetDelayMs);

    if (this.taps.length < 2) {
      return { bpm: null, tapCount: this.taps.length, confidence: 0 };
    }

    const intervals = this.getIntervals();
    const bpm = this.calculateBPM(intervals);
    const confidence = this.calculateConfidence(intervals);

    return { bpm, tapCount: this.taps.length, confidence };
  }

  reset(): void {
    this.taps = [];
    if (this.resetTimer !== null) {
      clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }
  }

  get tapCount(): number {
    return this.taps.length;
  }

  private getIntervals(): number[] {
    const intervals: number[] = [];
    for (let i = 1; i < this.taps.length; i++) {
      intervals.push(this.taps[i] - this.taps[i - 1]);
    }
    return intervals;
  }

  private calculateBPM(intervals: number[]): number {
    const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    return Math.round(60_000 / avg);
  }

  // Returns 0–1: how consistent the tap intervals are.
  // 1 = perfect metronome, 0 = wildly inconsistent.
  private calculateConfidence(intervals: number[]): number {
    if (intervals.length < 2) return 0;
    const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const variance =
      intervals.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) /
      intervals.length;
    const stdDev = Math.sqrt(variance);
    const cv = stdDev / avg; // coefficient of variation
    return Math.max(0, Math.min(1, 1 - cv * 2));
  }
}
