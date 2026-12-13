import { goal, ratio, standard, type Recipe } from "./brew";

export const customers = [
  {
    id: "ardi",
    name: "Ardi",
    difficulty: "easy",
    minimum: 70,
    water: 10,
    heat: 2,
  },
  {
    id: "nisa",
    name: "Nisa",
    difficulty: "easy",
    minimum: 65,
    water: 12,
    heat: 3,
  },
  {
    id: "budi",
    name: "Pak Budi",
    difficulty: "regular",
    minimum: 80,
    water: 6,
    heat: 2,
  },
  {
    id: "maya",
    name: "Maya",
    difficulty: "regular",
    minimum: 78,
    water: 8,
    heat: 1,
  },
  {
    id: "raka",
    name: "Raka",
    difficulty: "regular",
    minimum: 76,
    water: 5,
    heat: 2,
  },
  {
    id: "dimas",
    name: "Dimas",
    difficulty: "preciseOrder",
    minimum: 90,
    water: 3,
    heat: 0,
  },
] as const;
export type CustomerId = (typeof customers)[number]["id"];
export function orderFor(visit: number, epoch: number) {
  if (
    !Number.isSafeInteger(visit) ||
    visit < 1 ||
    !Number.isSafeInteger(epoch) ||
    epoch < 0
  )
    throw Error("Invalid visit");
  const index = (visit - 1) % customers.length;
  const customer = customers[index];
  return {
    id: "v60-" + epoch + "-" + visit,
    visit,
    index,
    customer,
    method: "V60",
    ...standard,
    water: goal.water,
    ratio,
    minimum: customer.minimum,
    tolerance: {
      dose: customer.difficulty === "easy" ? 1 : 0,
      water: customer.water,
      temperature: customer.heat,
      ratio: customer.difficulty === "easy" ? 1 : customer.water / 10,
    },
  };
}
export type Order = ReturnType<typeof orderFor>;
export function reaction(value: number) {
  return value >= 90
    ? "delighted"
    : value >= 80
      ? "satisfied"
      : value >= 60
        ? "neutral"
        : value >= 40
          ? "disappointed"
          : "veryDisappointed";
}
export function evaluate(
  order: Order,
  brew: Recipe & { water: number; score: number },
) {
  const close = (a: number, b: number, t: number) =>
    Math.abs(a - b) <= t + 1e-9;
  const t = order.tolerance;
  const checks = {
    dose: close(brew.dose, order.dose, t.dose),
    water: close(brew.water, order.water, t.water),
    temperature: close(brew.temperature, order.temperature, t.temperature),
    grind: brew.grind === order.grind,
    ratio: close(brew.water / brew.dose, order.ratio, t.ratio),
    quality: brew.score >= order.minimum,
  };
  const hits = Object.values(checks).filter(Boolean).length;
  const satisfaction = Math.max(
    0,
    Math.min(100, Math.round((7 * brew.score + 50 * hits) / 10)),
  );
  return {
    checks,
    accuracy: Math.round((100 * hits) / 6),
    satisfaction,
    reaction: reaction(satisfaction),
  };
}
const edges = {
  arriving: ["ordering", "abandoned"],
  ordering: ["accepted", "leaving", "abandoned"],
  accepted: ["brewing", "abandoned"],
  brewing: ["serving", "abandoned"],
  serving: ["accepted", "saving", "abandoned"],
  saving: ["reaction", "completed"],
  reaction: ["leaving", "completed"],
  leaving: ["completed"],
  completed: ["arriving"],
  abandoned: ["arriving"],
} as const;
export type Phase = keyof typeof edges;
export function transition(from: Phase, to: Phase): Phase {
  if (!(edges[from] as readonly Phase[]).includes(to))
    throw Error("Invalid order transition");
  return to;
}
export function portrait(phase: Phase, satisfaction: number) {
  if (phase === "arriving") return 1;
  if (phase === "ordering") return 2;
  if (phase === "leaving") return 7;
  if (phase === "reaction")
    return satisfaction >= 80 ? 4 : satisfaction >= 60 ? 5 : 6;
  return phase === "serving" || phase === "saving" ? 3 : 0;
}
export type Delivery = {
  visit: number;
  customer: CustomerId;
  satisfaction: number;
};
export function emptyShop() {
  return {
    version: 1 as const,
    encounters: 0,
    served: 0,
    sum: 0,
    highest: 0,
    satisfied: 0,
    recent: [] as Delivery[],
  };
}
export type Shop = ReturnType<typeof emptyShop>;
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
function validDelivery(d: Delivery, visits: number) {
  return (
    d &&
    natural(d.visit) &&
    d.visit > 0 &&
    d.visit <= visits &&
    d.customer === orderFor(d.visit, 0).customer.id &&
    natural(d.satisfaction) &&
    d.satisfaction <= 100
  );
}
export function readShop(value: unknown): Shop {
  if (value === undefined) return emptyShop();
  const s = value as Shop;
  if (
    s?.version !== 1 ||
    ![s.encounters, s.served, s.sum, s.highest, s.satisfied].every(natural) ||
    s.served > s.encounters ||
    s.satisfied > s.served ||
    s.sum > s.served * 100 ||
    s.highest > 100 ||
    !Array.isArray(s.recent) ||
    s.recent.length !== Math.min(s.served, 20) ||
    !s.recent.every((d) => validDelivery(d, s.encounters)) ||
    new Set(s.recent.map((d) => d.visit)).size !== s.recent.length
  )
    throw Error("Invalid shop");
  return s;
}
export function deliver(s: Shop, d: Delivery, id: string, epoch: number) {
  if (
    !validDelivery(d, s.encounters) ||
    orderFor(d.visit, epoch).id !== id ||
    s.encounters - d.visit >= 20
  )
    throw Error("Invalid receipt");
  if (s.recent.some((r) => r.visit === d.visit)) return s;
  return readShop({
    ...s,
    served: s.served + 1,
    sum: s.sum + d.satisfaction,
    highest: Math.max(s.highest, d.satisfaction),
    satisfied: s.satisfied + Number(d.satisfaction >= 80),
    recent: [d, ...s.recent.slice(0, 19)],
  });
}
