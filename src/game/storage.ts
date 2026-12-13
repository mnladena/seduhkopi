import { deliver, emptyShop, readShop, type Shop } from "./customer";
import { emptyJournal, readJournal, record, type Entry } from "./journal";
// Keep the original database key so existing players retain their gold.
const open = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open("brew-bloom", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("save");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });

export function validGold(value: unknown): number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? value
    : 0;
}

type Progress = ReturnType<typeof record> & { shop: Shop; invalid?: boolean };
export function applyChange(
  gold: number,
  journal: ReturnType<typeof emptyJournal>,
  shop: Shop,
  change?: Entry | "visit",
): Progress {
  const current = { gold, journal, shop, best: false };
  if (!change) return current;
  if (change === "visit")
    return {
      ...current,
      shop: readShop({ ...shop, encounters: shop.encounters + 1 }),
    };
  if (change.id.startsWith("v60-") && !change.delivery)
    throw Error("Missing receipt");
  const next = change.delivery
    ? deliver(shop, change.delivery, change.id, journal.epoch)
    : shop;
  if (change.delivery && next === shop) return current;
  const { id, at, score, water } = change;
  return { ...record(gold, journal, { id, at, score, water }), shop: next };
}
// Read and apply each reward in one transaction, including across tabs.
export async function progress(change?: Entry | "reset" | "visit") {
  const db = await open();
  try {
    return await new Promise<Progress>((resolve, reject) => {
      const tx = db.transaction("save", change ? "readwrite" : "readonly");
      const store = tx.objectStore("save");
      const goldRequest = store.get("gold");
      const shop = store.get("customers");
      const history = store.get("journal");
      let result: Progress;
      history.onsuccess = () => {
        const gold = validGold(goldRequest.result);
        try {
          if (change === "reset")
            result = {
              gold: 0,
              journal: emptyJournal(Date.now()),
              shop: emptyShop(),
              best: false,
            };
          else {
            result = applyChange(
              gold,
              readJournal(history.result),
              readShop(shop.result),
              change,
            );
          }
          if (change === "visit") store.put(result.shop, "customers");
          else if (change) {
            store.put(result.shop, "customers");
            store.put(result.gold, "gold");
            store.put(result.journal, "journal");
          }
        } catch {
          if (change) {
            // The browser may already have aborted a failed request.
            try {
              tx.abort();
            } catch (error) {
              reject(error);
            }
          } else
            result = {
              gold,
              journal: emptyJournal(),
              shop: emptyShop(),
              best: false,
              invalid: true,
            };
        }
      };
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
