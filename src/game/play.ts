import { Brew, boundaries, targets, goal } from "./brew";

// Advance with the previous input before switching to the next one.
export class Session extends Brew {
  paused = true;
  private last = 0;
  advance(now: number, pouring = this.pouring, paused = this.paused) {
    if (!Number.isFinite(now) || now < this.last) return;
    if (!this.paused) this.tick(Math.min(250, now - this.last) * 0.003);
    this.last = now;
    this.paused = paused;
    this.pouring = pouring && !paused && !this.finished;
  }
  get visual() {
    const stage = this.finished
      ? 8
      : boundaries.findIndex((t) => t > this.seconds) - 1;
    return {
      water: this.water,
      seconds: this.seconds,
      stage,
      pouring: this.pouring,
      finished: this.finished,
      blooming: stage === 0,
      drawdown: stage === 7,
      paused: this.paused,
    };
  }
}
export function cue(stage: number, water: number, pouring: boolean) {
  const target = targets[Math.min(3, Math.floor(stage / 2))].water;
  if (stage === 8) return "complete";
  if (water > target + 0.05) return "over";
  if (stage % 2) {
    if (pouring) return "release";
    if (water < target - 0.05) return "short";
    return stage === 7 ? "drain" : "rest";
  }
  if (water >= target - 0.05) return "reached";
  return pouring ? "flow" : "hold";
}

export function advice(b: Brew) {
  const penalties = b.penalties();
  const keys = Object.keys(penalties) as (keyof typeof penalties)[];
  const worst = keys.reduce((a, k) => (penalties[k] > penalties[a] ? k : a));
  if (penalties[worst] === 0) return "precise";
  if (worst === "accuracy") {
    const errors = targets.map((t, i) => b.checkpoints[i] - t.water);
    return errors.reduce((a, b) => (Math.abs(a) >= Math.abs(b) ? a : b)) < 0
      ? "addWater"
      : "lessWater";
  }
  if (worst === "ratio" && Math.abs(b.water - goal.water) > 1)
    return b.water < goal.water ? "addWater" : "lessWater";
  return (
    {
      dose: "doseTip",
      temperature: "heatTip",
      grind: "grindTip",
      ratio: "doseTip",
      timing: "timeTip",
    } as const
  )[worst];
}
