import { beans, product, rules, type Bean } from "./catalog";
export type Stock = Record<Bean, number>;
export const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
export const remaining = (grams: number, dose: number) =>
  Math.floor(grams / dose);
export function stockChange(stock: Stock, id: Bean, grams: number): Stock {
  product(id);
  if (
    !Number.isSafeInteger(grams) ||
    !natural(stock[id]) ||
    !natural(stock[id] + grams)
  )
    throw Error("Invalid quantity");
  return { ...stock, [id]: stock[id] + grams };
}
export function starterStock(): Stock {
  return Object.fromEntries(
    beans.map((b) => [b.id, b.id === "gayo" ? rules.starter : 0]),
  ) as Stock;
}
