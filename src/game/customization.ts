import { item, type Id, type Room, type Item } from "./ownership";
export type Placement = {
  kind: "place";
  item: Id;
  slot: Item["slot"];
  show: boolean;
};
export function place(r: Room, c: Placement) {
  if (
    !r.owned.includes(c.item) ||
    item(c.item).slot !== c.slot ||
    typeof c.show !== "boolean"
  )
    throw Error("Invalid placement");
  const placed = { ...r.placed };
  if (c.show) placed[c.slot] = c.item;
  else delete placed[c.slot];
  return { ...r, placed };
}
