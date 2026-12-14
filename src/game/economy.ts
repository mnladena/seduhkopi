import { rules, beans, type Bean } from "./catalog";
import { starterStock, stockChange, natural, type Stock } from "./inventory";
import { needsRelief, purchase } from "./market";
import {
  checkRecipe,
  validateActive,
  type Active,
  type Draft,
  type Snapshot,
} from "./active";
import { consume } from "./consumption";
import { duration } from "./brew";
import { orderFor } from "./customer";
import { unlocked } from "./unlocks";

export type Movement = {
  item?: import("./ownership").Id;
  id: string;
  kind: "starter" | "bought" | "used" | "income" | "relief";
  bean: Bean | null;
  grams: number;
  gold: number;
};
export type Economy = {
  version: 1;
  starter: true;
  sequence: number;
  stock: Stock;
  selected: Bean;
  active: Active | null;
  events: Movement[];
};
export function movement(e: Economy, m: Movement): Economy {
  return {
    ...e,
    sequence: e.sequence + 1,
    events: [m, ...e.events.slice(0, rules.history - 1)],
  };
}
export type Action =
  | { kind: "buy"; bean: Bean; packs: number; id: string }
  | { kind: "aid"; id: string }
  | { kind: "accept"; visit: number; id: string; draft: Draft }
  | { kind: "draft" | "start"; id: string; draft: Draft }
  | { kind: "checkpoint"; id: string; cup: Snapshot }
  | { kind: "remake" | "abandon"; id: string };
export const transactionId = (epoch: number, e: Economy) =>
  epoch + ":" + (e.sequence + 1);
export const activeId = (a: Active) => a.attempt || a.draftId;
export function transact(
  e: Economy,
  gold: number,
  served: number,
  visits: number,
  epoch: number,
  c: Action,
) {
  const seq = transactionId(epoch, e);
  let next = e;
  if (c.kind === "buy" || c.kind === "aid") {
    if (c.id !== seq) throw Error("Stale transaction");
    if (c.kind === "buy") {
      const paid = purchase(e.stock, gold, served, c.bean, c.packs);
      next = movement(
        { ...e, stock: paid.stock },
        {
          kind: "bought",
          id: seq,
          bean: c.bean,
          grams: c.packs * rules.pack,
          gold: paid.gold - gold,
        },
      );
      gold = paid.gold;
    } else {
      if (!needsRelief(e.stock, gold)) throw Error("Not eligible");
      const grams = rules.relief - e.stock.gayo;
      next = movement(
        { ...e, stock: stockChange(e.stock, "gayo", grams), selected: "gayo" },
        { kind: "relief", id: seq, bean: "gayo", grams, gold: 0 },
      );
    }
  } else if (c.kind === "accept") {
    if (e.active || c.visit !== visits || c.id !== orderFor(visits, epoch).id)
      throw Error("Stale order");
    checkRecipe(c.draft);
    next = {
      ...e,
      active: {
        visit: c.visit,
        id: c.id,
        draftId: c.id,
        ...c.draft,
        attempt: "",
        cup: null,
      },
    };
  } else {
    const a = e.active;
    if (!a || activeId(a) !== c.id) throw Error("Stale attempt");
    if (c.kind === "abandon") next = { ...e, active: null };
    if (c.kind === "remake") {
      if (a.cup?.seconds !== duration) throw Error("Cup not ready");
      next = {
        ...e,
        active: {
          ...a,
          draftId: a.id + "-" + a.attempt,
          attempt: "",
          cup: null,
        },
      };
    }
    if (c.kind === "draft" || c.kind === "start") {
      if (a.cup || !unlocked(c.draft.bean, served))
        throw Error("Invalid selection");
      checkRecipe(c.draft);
      next = { ...e, selected: c.draft.bean, active: { ...a, ...c.draft } };
      if (c.kind === "start") {
        const paid = consume(e.stock, a, c.draft, seq, served);
        next = movement(
          { ...next, ...paid },
          {
            kind: "used",
            bean: c.draft.bean,
            id: seq,
            grams: -c.draft.recipe.dose,
            gold: 0,
          },
        );
      }
    }
    if (c.kind === "checkpoint") {
      const previous = a.cup;
      if (
        !previous ||
        previous.seconds === duration ||
        c.cup.seconds < previous.seconds ||
        c.cup.water < previous.water ||
        c.cup.outside < previous.outside ||
        previous.checkpoints.some((value, i) => c.cup.checkpoints[i] !== value) ||
        (c.cup.seconds === previous.seconds &&
          (c.cup.water !== previous.water || c.cup.outside !== previous.outside))
      )
        throw Error("Stale checkpoint");
      next = { ...e, active: { ...a, cup: c.cup } };
    }
  }
  if (next.active) {
    validateActive(next.active, epoch, visits);
    if (!unlocked(next.active.bean, served)) throw Error("Locked");
  }
  if (!natural(next.sequence)) throw Error("Invalid sequence");
  return { economy: next, gold };
}
export function starter(epoch: number): Economy {
  return {
    version: 1,
    starter: true,
    sequence: 1,
    stock: starterStock(),
    selected: beans[0].id,
    active: null,
    events: [
      {
        id: epoch + ":1",
        kind: "starter",
        bean: "gayo",
        grams: rules.starter,
        gold: 0,
      },
    ],
  };
}
