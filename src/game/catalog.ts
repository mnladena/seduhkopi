export const rules = {
  starter: 150,
  pack: 100,
  minimum: 10,
  maximum: 25,
  low: 30,
  relief: 15,
  history: 40,
};
export const beans = [
  { id: "gayo", name: "Aceh Gayo", price: 40, unlock: 0 },
  { id: "preanger", name: "Java Preanger", price: 45, unlock: 5 },
  { id: "kintamani", name: "Bali Kintamani", price: 50, unlock: 10 },
  { id: "toraja", name: "Toraja", price: 55, unlock: 20 },
  { id: "bajawa", name: "Flores Bajawa", price: 60, unlock: 30 },
  { id: "wamena", name: "Papua Wamena", price: 65, unlock: 50 },
] as const;
export type Bean = (typeof beans)[number]["id"];
export function product(id: Bean) {
  const p = beans.find((b) => b.id === id);
  if (!p) throw Error("Unknown product");
  return p;
}
