import { item } from "./ownership";
import { beans, product, rules } from "./catalog";
import { natural } from "./inventory";
import { starter, type Economy } from "./economy";
import { validateActive } from "./active";
export function migrate(raw: unknown, epoch: number, visits: number): Economy {
  if (raw === undefined) return starter(epoch);
  const e = raw as Economy;
  if (
    e?.version !== 1 ||
    e.starter !== true ||
    !natural(e.sequence) ||
    !e.sequence ||
    !beans.every((b) => natural(e.stock?.[b.id])) ||
    !Array.isArray(e.events) ||
    e.events.length !== Math.min(rules.history, e.sequence) ||
    !e.events.every(
      (m, i) =>
        m?.id === epoch + ":" + (e.sequence - i) &&
        (m.item === undefined || item(m.item)) &&
        Number.isSafeInteger(m.gold) &&
        Number.isSafeInteger(m.grams) &&
        ["starter", "bought", "used", "income", "relief"].includes(m.kind) &&
        (m.bean === null || product(m.bean)),
    )
  )
    throw Error("Invalid inventory");
  product(e.selected);
  if (e.active !== null) {
    validateActive(e.active, epoch, visits);
    if (e.active.attempt) {
      const n = Number(e.active.attempt.split(":")[1]);
      if (
        !natural(n) ||
        n < 2 ||
        n > e.sequence ||
        e.active.attempt !== epoch + ":" + n
      )
        throw Error("Invalid receipt");
    }
  }
  return e;
}
