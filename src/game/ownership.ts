import { equipment } from "./equipment";
import { decorations } from "./decorations";
import { tier } from "./progression";
import { natural } from "./inventory";
export const items = [...equipment, ...decorations];
export type Item = (typeof items)[number];
export type Id = Item["id"];
export type Room = {
  version: 1;
  migrated: number;
  earned: number;
  owned: Id[];
  placed: Partial<Record<Item["slot"], Id>>;
};
export function item(id: Id) {
  const found = items.find((i) => i.id === id);
  if (!found) throw Error("Unknown collectible");
  return found;
}
export function room(served = 0): Room {
  return { version: 1, migrated: served, earned: 0, owned: [], placed: {} };
}
export function readRoom(raw: unknown, served: number) {
  if (raw === undefined) return room(served);
  const r = raw as Room;
  if (
    r?.version !== 1 ||
    !natural(r.migrated) ||
    r.migrated > served ||
    !natural(r.earned) ||
    !natural(r.earned + r.migrated) ||
    r.earned > 5 * (served - r.migrated) ||
    r.earned < served - r.migrated ||
    !Array.isArray(r.owned) ||
    r.owned.length > items.length ||
    new Set(r.owned).size !== r.owned.length ||
    r.owned.some(
      (id) => item(id).level > tier(r.migrated + r.earned, served),
    ) ||
    !r.placed ||
    Object.getPrototypeOf(r.placed) !== Object.prototype ||
    Object.entries(r.placed).some(
      ([slot, id]) => !r.owned.includes(id) || item(id).slot !== slot,
    )
  )
    throw Error("Invalid shop");
  return r;
}
