export type Grind = "fine" | "medium" | "coarse";
export type Recipe = { dose: number; temperature: number; grind: Grind };
export const standard: Recipe = { dose: 15, temperature: 93, grind: "medium" };
export const targets = [
  { time: 10, water: 45 },
  { time: 55, water: 105 },
  { time: 85, water: 165 },
  { time: 115, water: 225 },
];
export const windows = [
  [0, 10],
  [40, 55],
  [70, 85],
  [100, 115],
];
export const duration = 165;
export const goal = targets[targets.length - 1];
export const ratio = goal.water / standard.dose;
export const boundaries = [...windows.flat(), duration];
export class Brew {
  seconds = 0;
  water = 0;
  pouring = false;
  finished = false;
  checkpoints: number[] = [];
  outside = 0;
  constructor(public recipe: Recipe) {}
  tick(dt: number) {
    if (this.finished || !Number.isFinite(dt) || dt <= 0) return;
    let remaining = Math.min(dt, duration - this.seconds);
    while (remaining > 1e-7) {
      const boundary =
        boundaries.find((t) => t > this.seconds + 1e-7) ?? duration;
      const step = Math.min(remaining, boundary - this.seconds);
      if (step <= 0) break;
      if (this.pouring) {
        const amount = Math.min(250 - this.water, step * 4.5);
        this.water += amount;
        if (
          !windows.some(
            ([a, b]) => this.seconds >= a - 1e-7 && this.seconds < b - 1e-7,
          )
        )
          this.outside += amount;
      }
      this.seconds += step;
      remaining -= step;
      if (Math.abs(this.seconds - boundary) < 1e-7) this.seconds = boundary;
      if (
        targets.some((t) => t.time === this.seconds) &&
        this.checkpoints.length <
          targets.filter((t) => t.time <= this.seconds).length
      )
        this.checkpoints.push(this.water);
    }
    if (this.seconds >= duration - 1e-7) {
      this.seconds = duration;
      this.finished = true;
      this.pouring = false;
    }
  }
  penalties() {
    const r = this.recipe;
    return {
      dose: Math.abs(r.dose - standard.dose) * 3,
      temperature: Math.abs(r.temperature - standard.temperature) * 2,
      grind: r.grind === standard.grind ? 0 : 12,
      ratio: Math.abs(this.water / r.dose - ratio) * 3,
      accuracy: targets.reduce(
        (s, t, i) => s + Math.abs((this.checkpoints[i] ?? 0) - t.water) * 0.15,
        0,
      ),
      timing: this.outside * 0.3,
    };
  }
  score() {
    const penalty = Object.values(this.penalties()).reduce((a, b) => a + b, 0);
    return Math.max(0, Math.min(100, Math.round(100 - penalty)));
  }
}
export const rewardFor = (score: number) => Math.round(score / 5);
