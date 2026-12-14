export const bands = [
  [90, 5],
  [80, 4],
  [60, 3],
  [40, 2],
  [0, 1],
];
export function xp(value: number) {
  if (!Number.isInteger(value) || value < 0 || value > 100)
    throw Error("Invalid satisfaction");
  return bands.find(([min]) => value >= min)![1];
}
