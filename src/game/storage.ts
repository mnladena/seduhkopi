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

// Read and apply each reward in one transaction, including across tabs.
export async function progress(change?: Entry | "reset") {
  const db = await open();
  try {
    return await new Promise<ReturnType<typeof record> & { invalid?: boolean }>(
      (resolve, reject) => {
        const tx = db.transaction("save", change ? "readwrite" : "readonly");
        const store = tx.objectStore("save");
        const goldRequest = store.get("gold");
        const history = store.get("journal");
        let result: ReturnType<typeof record> & { invalid?: boolean };
        history.onsuccess = () => {
          const gold = validGold(goldRequest.result);
          try {
            if (change === "reset")
              result = {
                gold: 0,
                journal: emptyJournal(Date.now()),
                best: false,
              };
            else {
              const journal = readJournal(history.result);
              result = change
                ? record(gold, journal, change)
                : { gold, journal, best: false };
            }
            if (change) {
              store.put(result.gold, "gold");
              store.put(result.journal, "journal");
            }
          } catch {
            if (change) tx.abort();
            else
              result = {
                gold,
                journal: emptyJournal(),
                best: false,
                invalid: true,
              };
          }
        };
        tx.oncomplete = () => resolve(result);
        tx.onabort = () => reject(tx.error);
      },
    );
  } finally {
    db.close();
  }
}
