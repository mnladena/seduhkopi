import { collect, type Collect } from "./shopPurchase";
import { place, type Placement } from "./customization";
import { room, readRoom, type Room } from "./ownership";
import { xp } from "./reputation";
import { fence, announce,prepare } from "./coordination";
import { migrate } from "./migration";
import {
  transact,
  starter,
  transactionId,
  movement,
  type Economy,
  type Action,
} from "./economy";
import { resume } from "./active";
import { orderFor, evaluate } from "./customer";
import { deliver, emptyShop, readShop, type Shop } from "./customer";
import { emptyJournal, readJournal, record, type Entry } from "./journal";
// Keep the original database key so existing players retain their gold.
const open = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open("brew-bloom", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("save");
    let blocked = false;
    r.onblocked = () => {
      blocked = true;
      reject(new Error("Save upgrade blocked"));
    };
    r.onsuccess = () => {
      const db = r.result;
      if (blocked) return db.close();
      db.onversionchange = () => db.close();
      resolve(db);
    };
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
export type Save = Progress & { economy: Economy; room?: Room };
export type Command = Entry | "reset" | "visit" | Action | Collect | Placement;
export function update(data: Save, change?: Command): Save {
  const r = data.room ?? room(data.shop.served);
  if (change === "reset") return { ...apply(data, change), room: room() };
  if (change && typeof change === "object" && "kind" in change) {
    if (change.kind === "place") return { ...data, room: place(r, change) };
    if (change.kind === "collect")
      return {
        ...data,
        ...collect(
          r,
          data.economy,
          data.gold,
          data.shop.served,
          data.journal.epoch,
          change,
        ),
      };
  }
  const next = apply(
    data,
    change as Exclude<Command, Collect | Placement> | undefined,
  );
  return {
    ...next,
    room:
      next.shop.served > data.shop.served
        ? { ...r, earned: r.earned + xp(next.shop.recent[0].satisfaction) }
        : r,
  };
}
function apply(
  data: Save,
  change?: Exclude<Command, Collect | Placement>,
): Save {
  const { journal, shop, gold, economy: e } = data;
  if (!change) return data;
  if (change === "reset") {
    const epoch = Math.max(Date.now(), journal.epoch + 1);
    return {
      gold: 0,
      best: false,
      shop: emptyShop(),
      journal: emptyJournal(epoch),
      economy: starter(epoch),
    };
  }
  if (change !== "visit" && "kind" in change) {
    if (
      change.kind === "accept" &&
      shop.recent.some((r) => r.visit === change.visit)
    )
      throw Error("Already served");
    return {
      ...data,
      ...transact(e, gold, shop.served, shop.encounters, journal.epoch, change),
    };
  }
  if (change === "visit" && e.active) throw Error("Order in progress");
  if (change !== "visit" && change.delivery) {
    if (shop.recent.some((r) => r.visit === change.delivery?.visit))
      return data;
    if (change.attempt || e.active) {
      const a = e.active;
      if (!a?.cup || a.id !== change.id || a.attempt !== change.attempt)
        throw Error("Wrong attempt");
      const brew = resume(a);
      const result = evaluate(orderFor(a.visit, journal.epoch), {
        ...a.recipe,
        water: brew.water,
        score: brew.score(),
      });
      if (
        !brew.finished ||
        brew.score() !== change.score ||
        brew.water !== change.water ||
        result.satisfaction !== change.delivery.satisfaction
      )
        throw Error("Invalid service");
    }
  }
  const next = applyChange(gold, journal, shop, change);
  if (change === "visit" || next.journal === journal)
    return { ...next, economy: e };
  const economy = movement(
    { ...e, active: change.delivery ? null : e.active },
    {
      kind: "income",
      id: transactionId(journal.epoch, e),
      bean: change.delivery ? (e.active?.bean ?? null) : null,
      grams: 0,
      gold: next.gold - gold,
    },
  );
  return { ...next, economy };
}
// Read and apply each reward in one transaction, including across tabs.
export async function progress(
  change?: Command,
  mode?: "claim" | "take" | "check",
) {
  const db = await open();
  let claim: Awaited<ReturnType<typeof prepare>> | undefined;
  let committed = false;
  try {
    if (mode === "claim" || mode === "take") claim = await prepare(db, mode === "take");
    return await new Promise<Save>((resolve, reject) => {
      const tx = db.transaction("save", "readwrite");
      const store = tx.objectStore("save");
      const decor = store.get("room");
      const owner = store.get("controller");
      const gold = store.get("gold"),
        history = store.get("journal"),
        guests = store.get("customers"),
        ledger = store.get("economy");
      let result: Save;
      ledger.onsuccess = () => {
        try {
          if (!fence(store, owner.result, claim)) {
            
            window.dispatchEvent(new Event("readonly"));
            tx.abort();
            return;
          }
          const journal =
            change === "reset"
              ? emptyJournal(
                  Number.isSafeInteger(history.result?.epoch)
                    ? history.result.epoch
                    : 0,
                )
              : readJournal(history.result);
          const shop =
            change === "reset" ? emptyShop() : readShop(guests.result);
          const economy = migrate(
            change === "reset" ? undefined : ledger.result,
            journal.epoch,
            shop.encounters,
          );
          const interior = readRoom(
            change === "reset" ? undefined : decor.result,
            shop.served,
          );
          result = update(
            {
              room: interior,
              gold: validGold(gold.result),
              journal,
              shop,
              economy,
              best: false,
            },
            change,
          );
          if (result.room !== interior || decor.result === undefined)
            store.put(result.room, "room");
          if (result.economy !== economy || ledger.result === undefined)
            store.put(result.economy, "economy");
          if (change === "reset" || result.gold !== validGold(gold.result))
            store.put(result.gold, "gold");
          if (result.shop !== shop) store.put(result.shop, "customers");
          if (result.journal !== journal) store.put(result.journal, "journal");
        } catch (error) {
          try {
            tx.abort();
          } catch {
            reject(error);
          }
        }
      };
      tx.oncomplete = () => {
        committed=true;if(claim)announce(claim);
        resolve(result);
      };
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    if(!committed)claim?.release();db.close();
  }
}
