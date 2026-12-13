import { describe, it, expect } from "vitest";
import {
  standard,
  targets,
  windows,
  duration,
  rewardFor,
} from "../src/game/brew";
import { Session, cue, advice } from "../src/game/play";
import {
  recover,
  readJournal,
  emptyJournal,
  record,
} from "../src/game/journal";
import { tutorialSeen } from "../src/game/session";
import { messages } from "../src/game/locale";

function ideal() {
  const b = new Session(standard);
  for (const [i, [start]] of windows.entries()) {
    b.tick(start - b.seconds);
    b.pouring = true;
    b.tick((targets[i].water - b.water) / 4.5);
    b.pouring = false;
  }
  b.tick(duration - b.seconds);
  return b;
}
describe("input clock", () => {
  it("credits a rapid press and stops between samples", () => {
    const s = new Session(standard);
    s.advance(0, false, false);
    s.advance(40, true);
    s.advance(60, false);
    s.advance(100);
    expect(s.water).toBeCloseTo(0.27);
    expect(s.seconds).toBeCloseTo(0.3);
    expect(s.pouring).toBe(false);
  });
  it("cancels a held pour on pause and ignores hidden time", () => {
    const s = new Session(standard);
    s.advance(10, true, false);
    s.advance(110, false, true);
    expect(s.visual.paused).toBe(true);
    expect(s.pouring).toBe(false);
    s.advance(9000, false, false);
    s.advance(9100);
    expect(s.seconds).toBeCloseTo(0.6);
    expect(s.water).toBeCloseTo(1.35);
  });
  it("caps stalls and ignores bad timestamps", () => {
    const s = new Session(standard);
    s.advance(100, true, false);
    s.advance(NaN, false);
    s.advance(70, false);
    s.advance(1000);
    expect(s.seconds).toBe(0.75);
    expect(s.water).toBe(3.375);
  });
  it("is independent of sample frequency for the same input times", () => {
    const run = (step: number) => {
      const s = new Session(standard);
      s.advance(0, true, false);
      for (let n = step; n < 1000; n += step) s.advance(n);
      s.advance(1000, false);
      return s.water;
    };
    expect(run(20)).toBeCloseTo(run(200));
  });
});
describe("V60 feedback", () => {
  it("moves between exact boundaries and ends with drawdown", () => {
    const s = new Session(standard);
    [0, 10, 40, 55, 70, 85, 100, 115, 165].forEach((t, i) => {
      s.tick(t - s.seconds);
      expect(s.visual).toMatchObject({
        stage: i,
        blooming: i === 0,
        drawdown: i === 7,
        finished: i === 8,
      });
    });
  });
  it("keeps all score and reward contributions", () => {
    const b = ideal();
    expect(b.checkpoints).toEqual([45, 105, 165, 225]);
    expect(b.score()).toBe(100);
    expect(advice(b)).toBe("precise");
    expect(rewardFor(b.score())).toBe(20);
    b.recipe = { dose: 20, temperature: 95, grind: "coarse" };
    expect(b.penalties()).toEqual({
      dose: 15,
      temperature: 4,
      grind: 12,
      ratio: 11.25,
      timing: 0,
      accuracy: 0,
    });
    expect(b.score()).toBe(58);
    expect(rewardFor(b.score())).toBe(12);
  });
  it("reports underpour and no reward at zero", () => {
    const s = new Session(standard);
    s.tick(165);
    expect(s.score()).toBe(0);
    expect(advice(s)).toBe("addWater");
    expect(rewardFor(s.score())).toBe(0);
  });
  it("separates water outside windows from checkpoint misses", () => {
    const s = new Session(standard);
    s.pouring = true;
    s.tick(20);
    expect(s.outside).toBe(45);
    expect(s.penalties().timing).toBe(13.5);
    s.tick(165);
    expect(s.water).toBe(250);
    expect(s.penalties().timing).toBeGreaterThan(s.penalties().accuracy);
    expect(advice(s)).toBe("timeTip");
  });
  it("advises a smaller pour when checkpoint overshoot dominates", () => {
    const s = ideal();
    s.checkpoints[1] += 12;
    expect(advice(s)).toBe("lessWater");
  });
  it("matches feedback to measurement and locale", () => {
    const keys = [
      cue(0, 0, false),
      cue(0, 3, true),
      cue(0, 45, true),
      cue(2, 110, false),
      cue(3, 90, false),
      cue(7, 225, false),
      cue(8, 225, false),
    ] as const;
    expect(keys).toEqual([
      "hold",
      "flow",
      "reached",
      "over",
      "short",
      "drain",
      "complete",
    ]);
    for (const key of keys)
      for (const dict of Object.values(messages))
        expect(dict[key]).toBeTruthy();
  });
});
describe("progress", () => {
  const item = { id: "a", score: 100, water: 225, at: 100 };
  it("migrates a legacy balance and keeps retry idempotent", () => {
    const a = record(37, readJournal(undefined), item);
    expect(a.gold).toBe(57);
    expect(a.best).toBe(true);
    const b = record(a.gold, a.journal, item);
    expect(b.gold).toBe(57);
    expect(b.journal.count).toBe(1);
    expect(b.best).toBe(false);
  });
  it("keeps 20 newest brews while preserving all-time records", () => {
    let j = emptyJournal();
    for (let i = 0; i < 25; i++)
      j = record(0, j, {
        ...item,
        id: String(i),
        score: i === 0 ? 100 : 50,
      }).journal;
    expect(j).toMatchObject({ count: 25, sum: 1300, best: 100, perfect: 1 });
    expect(j.recent).toHaveLength(20);
    expect(j.recent[0].id).toBe("24");
    expect(j.recent[19].id).toBe("5");
    expect(record(0, j, item).best).toBe(false);
  });
  it("rejects corrupt or unknown data without mutating the old save", () => {
    const j = emptyJournal();
    expect(() => readJournal({ ...j, version: 2 })).toThrow();
    expect(() => record(0, j, { ...item, score: 101 })).toThrow();
    expect(() => record(Number.MAX_SAFE_INTEGER, j, item)).toThrow();
    expect(j.count).toBe(0);
  });
  it("recognizes only explicit tutorial preferences", () => {
    expect([null, "true", "skipped", "done"].map(tutorialSeen)).toEqual([
      false,
      false,
      true,
      true,
    ]);
  });
});

it("recovers an interrupted completion only before its commit or reset", () => {
  const j = emptyJournal();
  const entry = { id: "x", score: 88, water: 224, at: 100 };
  const raw = JSON.stringify({ entry, count: 0, epoch: 0 });
  expect(recover(raw, j)).toEqual(entry);
  expect(recover(raw, record(0, j, entry).journal)).toBeNull();
  expect(recover(raw, emptyJournal(123))).toBeNull();
  expect(recover("{", j)).toBeNull();
  expect(recover(raw, { ...j, count: 21 })).toBeNull();
});
