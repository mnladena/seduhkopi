import { expect, it, vi } from "vitest";
import {
  customers,
  deliver,
  emptyShop,
  evaluate,
  orderFor,
  portrait,
  reaction,
  readShop,
  transition,
  type Delivery,
  type Phase,
} from "../src/game/customer";
import { dialogue } from "../src/game/dialogue";
import { Session } from "../src/game/play";
import { standard, windows, rewardFor } from "../src/game/brew";
import { emptyJournal, record, recover } from "../src/game/journal";
import { applyChange } from "../src/game/storage";
import { bindModel, character, mountRenderer } from "../src/game/rive";
import type { Rive } from "@rive-app/canvas";

const first = orderFor(1, 0);
const item = (visit: number, satisfaction = 95): Delivery => ({
  visit,
  satisfaction,
  customer: orderFor(visit, 0).customer.id,
});
const entry = {
  id: first.id,
  score: 90,
  water: 224,
  at: 1234,
  delivery: item(1),
};
it("rotates six stable customers with complete bilingual conversations", () => {
  expect(new Set(customers.map((c) => c.id)).size).toBe(6);
  for (const lang of Object.values(dialogue)) {
    expect(Object.keys(lang)).toHaveLength(6);
    for (const c of customers) {
      const lines = lang[c.id];
      expect(lines).toHaveLength(5);
      expect(lines.every((l) => l.trim())).toBe(true);
    }
  }
});
it("uses unique deterministic visits across rotations and resets", () => {
  expect(orderFor(1, 0)).toEqual(first);
  expect(orderFor(7, 0).customer.id).toBe(first.customer.id);
  expect(new Set([first.id, orderFor(7, 0).id, orderFor(1, 1).id]).size).toBe(
    3,
  );
  expect(() => orderFor(0, 0)).toThrow();
});
it.each(customers)("allows a perfect standard V60 for $id", (customer) => {
  const order = orderFor(customers.indexOf(customer) + 1, 0);
  const brew = new Session(standard);
  for (const [a, b] of windows) {
    brew.pouring = false;
    brew.tick(a - brew.seconds);
    brew.pouring = true;
    brew.tick((a === 0 ? 45 : 60) / 4.5);
    brew.pouring = false;
    brew.tick(b - brew.seconds);
  }
  brew.tick(165 - brew.seconds);
  expect(brew.score()).toBe(100);
  expect(order).toMatchObject({
    ...standard,
    method: "V60",
    water: 225,
    ratio: 15,
  });
  expect(
    evaluate(order, { ...standard, score: brew.score(), water: brew.water }),
  ).toMatchObject({ accuracy: 100, satisfaction: 100, reaction: "delighted" });
});
it("checks inclusive margins, grind and minimum without changing quality", () => {
  const cup = { ...standard, temperature: 95, water: 235, score: 70 };
  expect(evaluate(first, cup).satisfaction).toBe(79);
  expect(
    evaluate(first, { ...cup, temperature: 96, grind: "fine", score: 69 })
      .accuracy,
  ).toBe(50);
  expect(evaluate(orderFor(6, 0), cup).checks.temperature).toBe(false);
  expect(
    evaluate(first, {
      ...cup,
      score: 0,
      dose: 20,
      water: 0,
      temperature: 83,
      grind: "fine",
    }).satisfaction,
  ).toBe(0);
});
it("maps five reaction bands and expression poses", () => {
  expect([0, 39, 40, 59, 60, 79, 80, 89, 90, 100].map(reaction)).toEqual([
    "veryDisappointed",
    "veryDisappointed",
    "disappointed",
    "disappointed",
    "neutral",
    "neutral",
    "satisfied",
    "satisfied",
    "delighted",
    "delighted",
  ]);
  expect([90, 70, 35].map((v) => portrait("reaction", v))).toEqual([4, 5, 6]);
});
it("requires service before reaction and permits a remake or abandonment", () => {
  let phase: Phase = "completed";
  for (const step of [
    "arriving",
    "ordering",
    "accepted",
    "brewing",
    "serving",
    "accepted",
    "brewing",
    "serving",
    "saving",
    "reaction",
    "leaving",
    "completed",
  ] as const)
    phase = transition(phase, step);
  expect(phase).toBe("completed");
  expect(transition("serving", "abandoned")).toBe("abandoned");
  expect(() => transition("ordering", "saving")).toThrow();
  expect(() => transition("saving", "saving")).toThrow();
  expect(() => transition("serving", "reaction")).toThrow();
});
it("adds visits to legacy saves without changing old records", () => {
  const old = record(37, emptyJournal(), {
    id: "old",
    at: 12,
    score: 80,
    water: 220,
  });
  const visit = applyChange(
    old.gold,
    old.journal,
    readShop(undefined),
    "visit",
  );
  expect(visit.journal).toBe(old.journal);
  expect(visit.gold).toBe(old.gold);
  expect(visit.shop.encounters).toBe(1);
  expect(visit.shop.served).toBe(0);
});
it("replays interrupted service once and commits all counters as a unit", () => {
  const original = applyChange(37, emptyJournal(), emptyShop(), "visit");
  const raw = JSON.stringify({ entry, epoch: 0, count: 0 });
  expect(recover(raw, original.journal, emptyShop())).toBeNull();
  expect(
    recover(raw.replace("ardi", "nisa"), original.journal, original.shop),
  ).toBeNull();
  const saved = applyChange(
    original.gold,
    original.journal,
    original.shop,
    recover(raw, original.journal, original.shop)!,
  );
  expect(original.shop.served).toBe(0);
  expect(saved.shop).toMatchObject({
    served: 1,
    sum: 95,
    highest: 95,
    satisfied: 1,
  });
  expect(saved.gold).toBe(37 + rewardFor(90));
  expect(saved.journal.count).toBe(1);
  expect(recover(raw, saved.journal, saved.shop)).toBeNull();
  expect(recover(raw, emptyJournal(88), original.shop)).toBeNull();
  expect(
    applyChange(saved.gold, saved.journal, saved.shop, entry),
  ).toMatchObject({
    gold: saved.gold,
    journal: saved.journal,
    shop: saved.shop,
  });
  expect(() =>
    applyChange(original.gold, original.journal, original.shop, {
      ...entry,
      score: 102,
    }),
  ).toThrow();
  expect(original.shop.served).toBe(0);
});
it("bounds history and rejects stale, malformed or mismatched receipts", () => {
  let s = emptyShop();
  for (let n = 1; n <= 26; n++)
    s = deliver({ ...s, encounters: n }, item(n, n), orderFor(n, 0).id, 0);
  expect(s.recent).toHaveLength(20);
  expect(s.recent[0].visit).toBe(26);
  expect(s.served).toBe(26);
  expect(s.sum).toBe(351);
  expect(() => deliver(s, item(1), first.id, 0)).toThrow();
  expect(() => deliver(s, item(26), first.id, 0)).toThrow();
  expect(() => readShop({ ...s, version: 9 })).toThrow();
  expect(() => readShop({ ...s, recent: [item(1, -1)] })).toThrow();
});
it("requires CustomerVM and two numeric controls", () => {
  const values: Record<string, { value: number }> = {
    customer: { value: 0 },
    pose: { value: 0 },
  };
  const vm = {
    viewModelName: "CustomerVM",
    properties: Object.keys(values).map((name) => ({ name, type: "number" })),
    number: (key: string) => values[key],
  };
  const actor = {
    activeArtboard: character.artboard,
    artboardWidth: 240,
    artboardHeight: 216,
    stateMachineNames: [character.machine],
    viewModelInstance: vm,
  } as unknown as Rive;
  bindModel(actor, character)({ customer: 4, pose: 3 });
  expect(values.pose.value).toBe(3);
  values.customer.value = 0;
  delete values.pose;
  expect(() => bindModel(actor, character)).toThrow(/pose/);
});

it.each([404, 200])(
  "keeps the customer SVG for HTTP %i with no valid export",
  async (status) => {
    const request = vi.fn(
      async () => new Response("damaged customer export", { status }),
    );
    vi.stubGlobal("fetch", request);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const ready = vi.fn();
    const player = mountRenderer({} as HTMLCanvasElement, ready, character);
    try {
      await vi.waitFor(() => expect(ready).toHaveBeenCalledWith(false));
      expect(request).toHaveBeenCalledWith(
        "/rive/customer.riv",
        expect.objectContaining({ signal: expect.any(AbortSignal) }),
      );
      expect(warn).toHaveBeenCalled();
      player.cleanup();
      expect(ready.mock.calls).toEqual([[false]]);
    } finally {
      player.cleanup();
      vi.unstubAllGlobals();
      warn.mockRestore();
    }
  },
);
