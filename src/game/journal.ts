import { deliver, type Delivery, type Shop } from "./customer";
import { rewardFor } from "./brew";

export type Entry = {
  delivery?: Delivery;
  attempt?: string;
  id: string;
  score: number;
  water: number;
  at: number;
};
export function emptyJournal(epoch = 0) {
  return {
    version: 1 as const,
    epoch,
    count: 0,
    sum: 0,
    best: 0,
    perfect: 0,
    recent: [] as Entry[],
  };
}
export type Journal = ReturnType<typeof emptyJournal>;
const natural = (v: unknown): v is number =>
  typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
function validEntry(e: Entry) {
  return (
    !!e &&
    typeof e.id === "string" &&
    !!e.id &&
    natural(e.score) &&
    e.score <= 100 &&
    Number.isFinite(e.water) &&
    e.water >= 0 &&
    e.water <= 250 &&
    natural(e.at) &&
    e.at <= 8640000000000000
  );
}
export function readJournal(value: unknown): Journal {
  if (value === undefined) return emptyJournal();
  const j = value as Journal;
  if (
    j?.version !== 1 ||
    !natural(j.epoch) ||
    !natural(j.count) ||
    !natural(j.sum) ||
    j.sum > j.count * 100 ||
    !natural(j.best) ||
    j.best > 100 ||
    !natural(j.perfect) ||
    j.perfect > j.count ||
    !Array.isArray(j.recent) ||
    j.recent.length !== Math.min(j.count, 20) ||
    !j.recent.every(validEntry)
  )
    throw Error("Invalid journal");
  return j;
}
export function record(gold: number, j: Journal, e: Entry) {
  if (!validEntry(e)) throw Error("Invalid brew");
  if (j.recent.some((r) => r.id === e.id))
    return { gold, journal: j, best: false };
  const total = gold + rewardFor(e.score);
  if (!natural(total)) throw Error("Invalid balance");
  const journal = {
    ...j,
    count: j.count + 1,
    sum: j.sum + e.score,
    best: Math.max(j.best, e.score),
    perfect: j.perfect + Number(e.score === 100),
    recent: [e, ...j.recent.slice(0, 19)],
  };
  return {
    gold: total,
    journal: readJournal(journal),
    best: e.score > j.best,
  };
}

// A reload can retry a pending write while its receipt still fits in the journal.
export function recover(
  raw: string | null,
  j: Journal,
  shop?: Shop,
): Entry | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw);
    if (
      p.epoch !== j.epoch ||
      !natural(p.count) ||
      p.count > j.count ||
      j.count - p.count >= 20 ||
      !validEntry(p.entry)
    )
      return null;
    if (p.entry.id.startsWith("v60-") && !p.entry.delivery) return null;
    if (
      p.entry.delivery &&
      (!shop || deliver(shop, p.entry.delivery, p.entry.id, j.epoch) === shop)
    )
      return null;
    return j.recent.some((r) => r.id === p.entry.id) ? null : p.entry;
  } catch {
    return null;
  }
}
