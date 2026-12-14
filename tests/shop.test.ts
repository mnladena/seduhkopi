import { expect, test } from "vitest";
import { tier } from "../src/game/progression";
import { xp } from "../src/game/reputation";
import { readRoom, room } from "../src/game/ownership";
import { starter, transactionId } from "../src/game/economy";
import { collect } from "../src/game/shopPurchase";
import { place } from "../src/game/customization";
import { permitted } from "../src/game/coordination";

test("both reputation and served guests gate each level", () => {
  for (const [points, guests, level] of [[40, 10, 2], [120, 30, 3], [250, 60, 4]]) {
    expect(tier(points, guests)).toBe(level);
    expect(tier(points - 1, guests)).toBe(level - 1);
    expect(tier(points, guests - 1)).toBe(level - 1);
  }
});

test("satisfaction bands include their lower bound", () => {
  expect([0,39,40,59,60,79,80,89,90,100].map(xp)).toEqual([1,1,2,2,3,3,4,4,5,5]);
  for (const n of [-1, 101, 1.5, NaN]) expect(() => xp(n)).toThrow();
});

test("legacy visits receive one point each only once", () => {
  const old = readRoom(undefined, 10);
  expect(old.migrated).toBe(10);
  const next = { ...old, earned: 5 };
  expect(readRoom(next, 11)).toEqual(next);
  expect(() => readRoom(next, 10)).toThrow();
  expect(() => readRoom(old, 11)).toThrow();
});

test("purchase validates balance, level, ownership and transaction sequence", () => {
  const e = starter(0);
  const c = { kind: "collect", item: "dripper", id: transactionId(0, e) } as const;
  expect(() => collect(room(), e, 119, 0, 0, c)).toThrow();
  expect(() => collect(room(), e, 500, 0, 0, { ...c, item: "scale" })).toThrow();
  const result = collect(room(), e, 120, 0, 0, c);
  expect(result.gold).toBe(0);
  expect(result.economy.stock).toEqual(e.stock);
  expect(() => collect(room(), result.economy, 500, 0, 0, c)).toThrow();
  expect(() => collect(result.room, e, 500, 0, 0, c)).toThrow();
  const show = { kind: "place", item: "dripper", slot: "cone", show: true } as const;
  expect(() => place(room(), show)).toThrow();
  expect(() => place(result.room, { ...show, slot: "floor" })).toThrow();
  const shown = place(result.room, show);
  expect(readRoom(shown, 0).placed.cone).toBe("dripper");
  expect(place(shown, { ...show, show: false })).toEqual(result.room);
  expect(() => readRoom({ ...shown, owned: [] }, 0)).toThrow();
});

test("a stale takeover cannot replace a newer controller", () => {
  expect(permitted(undefined, "first")).toBe(true);
  expect(permitted("first", "second")).toBe(false);
  expect(permitted("first", "second", "first")).toBe(true);
  expect(permitted("second", "third", "first")).toBe(false);
});
