import { afterEach, expect, it, vi } from "vitest";
import { offlineApp } from "../src/game/pwa";

afterEach(() => {
  vi.unstubAllGlobals();
});

async function setup(standalone = false) {
  const events = new EventTarget();
  const controller = new AbortController();
  vi.stubGlobal("window", events);
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("matchMedia", () =>
    Object.assign(new EventTarget(), { matches: standalone }),
  );
  const pwa = offlineApp();
  await pwa.start(controller.signal);
  return { pwa, events, controller };
}

it("only prompts on demand and consumes each installation event once", async () => {
  const { pwa, events } = await setup();
  const prompt = vi.fn();
  expect(pwa.canInstall).toBe(false);
  events.dispatchEvent(
    Object.assign(new Event("beforeinstallprompt"), { prompt }),
  );
  expect(pwa.canInstall).toBe(true);
  expect(prompt).not.toHaveBeenCalled();
  await Promise.all([pwa.install(), pwa.install()]);
  expect(prompt).toHaveBeenCalledTimes(1);
  expect(pwa.canInstall).toBe(false);
  events.dispatchEvent(new Event("appinstalled"));
  expect(pwa.installed).toBe(true);
});

it("never offers install in standalone or reports ready without a worker", async () => {
  const { pwa, events } = await setup(true);
  events.dispatchEvent(new Event("beforeinstallprompt"));
  expect(pwa.canInstall).toBe(false);
  expect(pwa.installed).toBe(true);
  expect(pwa.state).toBe("cacheFailure");
});

it("drops listeners on teardown and tolerates rejected persistence", async () => {
  const { pwa, controller, events } = await setup();
  vi.stubGlobal("navigator", { storage: { persist: async () => false } });
  await pwa.protect();
  expect(pwa.protection).toBe("bestEffort");
  controller.abort();
  events.dispatchEvent(new Event("beforeinstallprompt"));
  expect(pwa.canInstall).toBe(false);
});
