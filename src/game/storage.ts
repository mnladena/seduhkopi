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
export async function balance(change?: number | "reset"): Promise<number> {
  const db = await open();
  try {
    return await new Promise<number>((resolve, reject) => {
      const tx = db.transaction(
        "save",
        change === undefined ? "readonly" : "readwrite",
      );
      const store = tx.objectStore("save");
      const request = store.get("gold");
      let gold = 0;
      request.onsuccess = () => {
        gold =
          change === "reset" ? 0 : validGold(request.result) + (change ?? 0);
        if (!Number.isSafeInteger(gold)) {
          tx.abort();
          return;
        }
        if (change !== undefined) store.put(gold, "gold");
      };
      tx.oncomplete = () => resolve(gold);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
