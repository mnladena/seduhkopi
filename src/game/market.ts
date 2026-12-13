import { product, rules, beans, type Bean } from "./catalog";
import { natural, stockChange, type Stock } from "./inventory";
import { unlocked } from "./unlocks";
export function purchase(
  stock: Stock,
  gold: number,
  served: number,
  id: Bean,
  packs: number,
) {
  const cost = product(id).price * packs;
  if (
    !unlocked(id, served) ||
    !natural(packs) ||
    !packs ||
    !natural(cost) ||
    !natural(gold) ||
    gold < cost
  )
    throw Error("Invalid purchase");
  return {
    gold: gold - cost,
    stock: stockChange(stock, id, packs * rules.pack),
  };
}
export function needsRelief(stock: Stock, gold: number) {
  return (
    gold < beans[0].price && beans.every((b) => stock[b.id] < rules.minimum)
  );
}
