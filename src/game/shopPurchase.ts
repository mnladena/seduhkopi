import { movement, transactionId, type Economy } from "./economy";
import { item, type Id, type Room } from "./ownership";
import { tier } from "./progression";
import { natural } from "./inventory";
export type Collect = { kind: "collect"; item: Id; id: string };
export function collect(
  room: Room,
  e: Economy,
  gold: number,
  served: number,
  epoch: number,
  c: Collect,
) {
  const p = item(c.item);
  if (
    c.id !== transactionId(epoch, e) ||
    room.owned.includes(p.id) ||
    p.level > tier(room.migrated + room.earned, served) ||
    !natural(gold) ||
    gold < p.price
  )
    throw Error("Invalid shop purchase");
  return {
    room: { ...room, owned: [...room.owned, p.id] },
    gold: gold - p.price,
    economy: movement(e, {
      kind: "bought",
      id: c.id,
      item: p.id,
      bean: null,
      gold: -p.price,
      grams: 0,
    }),
  };
}
