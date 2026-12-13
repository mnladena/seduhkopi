import { duration, targets, type Recipe } from "./brew";
import { Session } from "./play";
import { rules, product, type Bean } from "./catalog";
import { natural } from "./inventory";
import { orderFor } from "./customer";

export type Draft = { bean: Bean; recipe: Recipe; guided: boolean };
export function snapshot(s: Session) {
  return {
    seconds: s.seconds,
    water: s.water,
    outside: s.outside,
    checkpoints: [...s.checkpoints],
  };
}
export type Snapshot = ReturnType<typeof snapshot>;
export type Active = Draft & {
  visit: number;
  id: string;
  draftId: string;
  attempt: string;
  cup: Snapshot | null;
};
export function checkRecipe(d: Draft) {
  product(d.bean);
  const { dose, temperature, grind } = d.recipe;
  if (
    typeof d.guided !== "boolean" ||
    !natural(dose) ||
    dose < rules.minimum ||
    dose > rules.maximum ||
    !natural(temperature) ||
    temperature < 80 ||
    temperature > 100 ||
    !["fine", "medium", "coarse"].includes(grind)
  )
    throw Error("Invalid recipe");
}
export function resume(a: Active) {
  checkRecipe(a);
  const s = new Session({ ...a.recipe });
  if (a.cup) {
    const { seconds, water, outside, checkpoints } = a.cup;
    if (
      ![seconds, water, outside].every(Number.isFinite) ||
      seconds < 0 ||
      seconds > duration ||
      water < 0 ||
      water > 250 ||
      outside < 0 ||
      outside > water + 1e-6 ||
      !Array.isArray(checkpoints) ||
      checkpoints.length !== targets.filter((t) => t.time <= seconds).length ||
      !checkpoints.every(
        (v, i) =>
          Number.isFinite(v) && v >= (checkpoints[i - 1] ?? 0) && v <= water,
      )
    )
      throw Error("Invalid checkpoint");
    s.seconds = seconds;
    s.water = water;
    s.checkpoints = [...checkpoints];
    s.outside = outside;
    s.finished = seconds === duration;
  }
  return s;
}
export function validateActive(a: Active, epoch: number, visits: number) {
  if (
    !a ||
    a.visit !== visits ||
    a.id !== orderFor(a.visit, epoch).id ||
    (a.draftId !== a.id && !a.draftId?.startsWith(a.id + "-" + epoch + ":")) ||
    typeof a.draftId !== "string" ||
    typeof a.attempt !== "string" ||
    (a.attempt !== "" && !a.attempt.startsWith(epoch + ":")) ||
    (a.cup === null ? a.attempt !== "" : !a.attempt || !a.cup)
  )
    throw Error("Invalid active order");
  resume(a);
}
