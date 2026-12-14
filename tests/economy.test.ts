import { test, expect } from "vitest";
import { beans, type Bean } from "../src/game/catalog";
import { unlocked } from "../src/game/unlocks";
import { messages } from "../src/game/locale";
import { update, type Save } from "../src/game/storage";
import { emptyShop, orderFor, evaluate } from "../src/game/customer";
import { emptyJournal } from "../src/game/journal";
import { starter, transactionId, activeId } from "../src/game/economy";
import { standard, windows, duration } from "../src/game/brew";
import { resume, snapshot } from "../src/game/active";
import { migrate } from "../src/game/migration";
import { needsRelief } from "../src/game/market";
import { xp } from "../src/game/reputation";
import { items } from "../src/game/ownership";
import { tier } from "../src/game/progression";
function init(gold = 0): Save {
  return {
    gold,
    shop: emptyShop(),
    journal: emptyJournal(),
    best: false,
    economy: starter(0),
  };
}
const id = (s: Save) => transactionId(s.journal.epoch, s.economy);
const buy = (s: Save, packs = 1, bean: Bean = "gayo", token = id(s)) =>
  update(s, { kind: "buy", bean, packs, id: token });
function accept(s: Save, dose = 15, bean: Bean = "gayo") {
  s = update(s, "visit");
  const visit = s.shop.encounters;
  return update(s, {
    kind: "accept",
    visit,
    id: orderFor(visit, s.journal.epoch).id,
    draft: { bean, recipe: { ...standard, dose }, guided: true },
  });
}
function start(s: Save, token = activeId(s.economy.active!)) {
  const { bean, recipe, guided } = s.economy.active!;
  return update(s, {
    kind: "start",
    id: token,
    draft: { bean, recipe, guided },
  });
}
function finish(s: Save, poor = false) {
  const a = s.economy.active!,
    b = resume(a);
  for (const [t] of windows) {
    b.tick(t - b.seconds);
    b.pouring = true;
    b.tick(t === 0 ? 10 : 60 / 4.5);
    b.pouring = false;
    if (poor) break;
  }
  b.tick(duration);
  return update(s, { kind: "checkpoint", cup: snapshot(b), id: a.attempt });
}
function receipt(s: Save) {
  const a = s.economy.active!,
    b = resume(a),
    o = orderFor(a.visit, s.journal.epoch);
  const score = b.score(),
    water = b.water;
  return {
    id: a.id,
    at: a.visit,
    attempt: a.attempt,
    score,
    water,
    delivery: {
      visit: a.visit,
      customer: o.customer.id,
      satisfaction: evaluate(o, { ...a.recipe, score, water }).satisfaction,
    },
  };
}
test("six localized products unlock exactly at served milestones", () => {
  expect(new Set(beans.map((b) => b.id)).size).toBe(6);
  expect(beans.map((b) => b.unlock)).toEqual([0, 5, 10, 20, 30, 50]);
  for (const b of beans) {
    expect(unlocked(b.id, b.unlock)).toBe(true);
    if (b.unlock) expect(unlocked(b.id, b.unlock - 1)).toBe(false);
    expect(messages["en-US"][b.id]).not.toBe(messages["id-ID"][b.id]);
  }
});
test("legacy migration retries safely and does not replenish stock", () => {
  expect(migrate(undefined, 0, 0)).toEqual(starter(0));
  const e = start(accept(init())).economy;
  expect(migrate(structuredClone(e), 0, 1).stock.gayo).toBe(135);
  expect(() => migrate({ ...e, starter: false }, 0, 1)).toThrow();
  expect(() =>
    migrate({ ...e, stock: { ...e.stock, gayo: -1 } }, 0, 1),
  ).toThrow();
});
test.each([0, -1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER])(
  "rejects quantity %s",
  (n) => expect(() => buy(init(200), n)).toThrow(),
);
test("locked or unaffordable purchases leave both balances intact", () => {
  const s = init(80);
  expect(() => buy(s, 1, "preanger")).toThrow();
  expect(() => buy(s, 3)).toThrow();
  expect(s).toEqual(init(80));
  expect(buy(s, 2)).toMatchObject({
    gold: 0,
    economy: { stock: { gayo: 350 } },
  });
});
test("duplicate purchase stays invalid beyond ledger retention", () => {
  let s = init(3000);
  const stale = id(s);
  for (let i = 0; i < 50; i++) s = buy(s);
  expect(migrate(s.economy, 0, 0).events).toHaveLength(40);
  expect(() => buy(s, 1, "gayo", stale)).toThrow();
});
test("accept is free, start and remake debit once, abandon keeps debit", () => {
  let s = accept(init(), 19);
  const first = activeId(s.economy.active!);
  expect(s.economy.stock.gayo).toBe(150);
  s = start(s);
  expect(() => start(s, first)).toThrow();
  expect(() =>
    update(s, { kind: "remake", id: activeId(s.economy.active!) }),
  ).toThrow();
  s = finish(s);
  s = update(s, { kind: "remake", id: activeId(s.economy.active!) });
  expect(s.economy.stock.gayo).toBe(131);
  expect(() => start(s, first)).toThrow();
  s = start(s);
  s = update(s, { kind: "abandon", id: activeId(s.economy.active!) });
  expect(s.economy.stock.gayo).toBe(112);
});
test("invalid initialization or insufficient stock never creates a paid attempt", () => {
  const s = accept(init());
  expect(() =>
    update(s, {
      kind: "start",
      id: s.economy.active!.id,
      draft: {
        guided: false,
        bean: "gayo",
        recipe: { ...standard, dose: 10.5 },
      },
    }),
  ).toThrow();
  s.economy.stock.gayo = 14;
  expect(() => start(s)).toThrow();
  expect(s.economy.active?.attempt).toBe("");
});
test("paid snapshot survives closure without wall time or held pour", () => {
  const s = start(accept(init())),
    a = s.economy.active!,
    b = resume(a);
  b.pouring = true;
  b.tick(12);
  const saved = update(s, {
    kind: "checkpoint",
    id: a.attempt,
    cup: snapshot(b),
  });
  const loaded = resume(migrate(structuredClone(saved.economy), 0, 1).active!);
  loaded.advance(900000);
  expect(loaded.paused).toBe(true);
  expect(loaded.pouring).toBe(false);
  expect(snapshot(loaded)).toEqual(snapshot(b));
  expect(() =>
    update(saved, { kind: "checkpoint", id: a.attempt, cup: a.cup! }),
  ).toThrow();
  expect(() => resume({ ...a, cup: { ...snapshot(b), water: -1 } })).toThrow();
});
test("checkpoints cannot rewind elapsed time, water, penalties or recorded targets", () => {
  const s = start(accept(init()));
  const a = s.economy.active!;
  const brew = resume(a);
  brew.pouring = true;
  brew.tick(12);
  const cup = snapshot(brew);
  expect(cup.outside).toBeGreaterThan(0);
  expect(cup.checkpoints.length).toBeGreaterThan(0);
  const cmd = { kind: "checkpoint", id: a.attempt, cup } as const;
  const saved = update(s, cmd);
  expect(update(saved, cmd)).toEqual(saved);
  for (const patch of [
    { seconds: 11 },
    { water: cup.water - 1 },
    { seconds: 13, outside: 0 },
    { seconds: 13, checkpoints: [1] },
    { water: cup.water + 1 },
  ]) {
    expect(() => update(saved, { ...cmd, cup: { ...cup, ...patch } })).toThrow("Stale checkpoint");
  }
});
test("completed service retry commits one reward, one customer and one record", () => {
  const s = structuredClone(finish(start(accept(init())))),
    r = receipt(s);
  expect(() => update(s, { ...r, score: 0 })).toThrow();
  expect(s.gold).toBe(0);
  const next = update(s, r);
  expect(next.room?.earned).toBe(xp(next.shop.recent[0].satisfaction));
  expect(update(next, r)).toEqual(next);
  expect(() => acceptDuplicate(next)).toThrow();
  function acceptDuplicate(state: Save) {
    return update(state, {
      kind: "accept",
      visit: 1,
      id: r.id,
      draft: { recipe: standard, bean: "gayo", guided: false },
    });
  }
  expect(next).toMatchObject({
    gold: 20,
    journal: { count: 1 },
    shop: { served: 1 },
    economy: { active: null, sequence: 3 },
  });
});
test("practice income leaves parked order and stock untouched", () => {
  const s = start(accept(init()));
  const p = update(s, { at: 1, id: "free", score: 100, water: 225 });
  expect(p.gold).toBe(20);
  expect(p.room).toEqual(s.room);
  expect(p.economy.active).toEqual(s.economy.active);
  expect(p.economy.stock).toEqual(s.economy.stock);
});
test("relief caps stock and reset invalidates pending purchases", () => {
  const s = init();
  s.economy.stock.gayo = 0;
  expect(needsRelief(s.economy.stock, 40)).toBe(false);
  const next = update(s, { kind: "aid", id: id(s) });
  expect(next.economy.stock.gayo).toBe(15);
  expect(() => update(next, { kind: "aid", id: id(next) })).toThrow();
  const fresh = update(next, "reset");
  expect(fresh.economy).toEqual(starter(fresh.journal.epoch));
  expect(() => buy({ ...fresh, gold: 100 }, 1, "gayo", id(s))).toThrow();
});
test("economy simulation", () => {
  for (const mode of [
    "standard",
    "furnish",
    "poor",
    "premium25",
    "small10",
    "remake",
    "abandon",
    "practice",
  ]) {
    let s = init(mode === "premium25" ? 10000 : 0),
      expense = 0,
      revenue = 0,
      relief = 0;
    const opening = s.gold;
    for (let i = 1; i <= 100; i++) {
      if (mode === "practice")
        s = update(s, { id: "free" + i, at: i, score: 100, water: 225 });
      else {
        const dose =
          mode === "premium25"
            ? 25
            : mode === "small10" ||
                (mode === "poor" && s.gold < 40 && s.economy.stock.gayo === 10)
              ? 10
              : 15;
        const bean =
          mode === "premium25"
            ? beans.filter((b) => b.unlock <= s.shop.served).at(-1)!.id
            : "gayo";
        s = accept(s, dose, bean);
        const restock = () => {
          if (s.economy.stock[bean] >= dose) return;
          if (needsRelief(s.economy.stock, s.gold)) {
            s = update(s, { kind: "aid", id: id(s) });
            relief++;
          } else {
            const old = s.gold;
            s = buy(s, 1, bean);
            expense += old - s.gold;
          }
        };
        restock();
        s = start(s);
        if (mode === "abandon" && i % 3 === 0)
          s = update(s, { kind: "abandon", id: activeId(s.economy.active!) });
        else {
          s = finish(s, mode === "poor");
          if (mode === "remake" && i % 3 === 0) {
            s = update(s, { kind: "remake", id: activeId(s.economy.active!) });
            restock();
            s = finish(start(s));
          }
          s = update(s, receipt(s));
        }
      }
      revenue +=
        s.economy.events[0].kind === "income" ? s.economy.events[0].gold : 0;
      if (mode === "furnish") {
        const room = s.room!;
        const level = tier(room.earned, s.shop.served);
        // Buy the cheapest available display and reserve one Gayo refill.
        const choice = items
          .filter((item) => item.level <= level && !room.owned.includes(item.id))
          .sort((a, b) => a.price - b.price)[0];
        if (choice && s.gold >= choice.price + 40) {
          s = update(s, { kind: "collect", item: choice.id, id: id(s) });
          expense += choice.price;
        }
        if ([10, 50, 100].includes(i))
          console.log("shop XP, level, owned", room.earned, level, s.room!.owned.length);
      }
      expect(s.gold).toBe(opening + revenue - expense);
      expect(s.gold).toBeGreaterThanOrEqual(0);
      if ([10, 50, 100].includes(i))
        console.log(
          mode,
          i,
          s.shop.served,
          revenue,
          expense,
          Object.values(s.economy.stock).reduce((a, b) => a + b, 0),
          beans.filter((b) => b.unlock <= s.shop.served).length,
          s.gold,
          relief,
        );
    }
  }
});
