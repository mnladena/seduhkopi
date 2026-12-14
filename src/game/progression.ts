export const levels = [
  { name: "Warung Kopi", xp: 0, guests: 0 },
  { name: "Kedai Seduh", xp: 40, guests: 10 },
  { name: "Rumah Kopi", xp: 120, guests: 30 },
  { name: "Seduh House", xp: 250, guests: 60 },
];
export const tier = (points: number, served: number) =>
  levels.filter((l) => points >= l.xp && served >= l.guests).length;
