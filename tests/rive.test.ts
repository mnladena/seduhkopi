import { afterEach, expect, it, vi } from "vitest";
import type { Rive } from "@rive-app/canvas";
import { bindStation, mountRive, useRive } from "../src/game/rive";
import { Session } from "../src/game/play";
import { standard } from "../src/game/brew";

function fixture() {
  const session = new Session(standard);
  const fields = Object.fromEntries(
    Object.entries(session.visual).map(([key, value]) => [key, { value }]),
  );
  const vm = {
    viewModelName: "BrewingVM",
    properties: Object.entries(fields).map(([name, field]) => ({
      name,
      type: typeof field.value,
    })),
    number: (key: string) => fields[key],
    boolean: (key: string) => fields[key],
  };
  const instance = {
    activeArtboard: "BrewingStation",
    artboardWidth: 480,
    artboardHeight: 300,
    stateMachineNames: ["BrewingController"],
    viewModelInstance: vm,
  } as unknown as Rive;
  return { instance, fields, session, vm };
}

it("copies session snapshots through cached handles and skips unchanged writes", () => {
  const { instance, session, fields } = fixture();
  const write = bindStation(instance);
  Object.freeze(fields.finished);
  session.advance(0, true, false);
  session.advance(200);
  write(session.visual);
  write(session.visual);
  expect(fields.water.value).toBe(session.water);
  expect(fields.pouring.value).toBe(true);
  session.advance(220, false, true);
  write(session.visual);
  expect(fields.paused.value).toBe(true);
  expect(fields.pouring.value).toBe(false);
});
it("rejects wrong artboards, types, defaults and absent bindings", () => {
  const { instance, vm, fields } = fixture();
  for (const change of [
    { activeArtboard: "Other" },
    { artboardHeight: 260 },
    { stateMachineNames: [] },
    { viewModelInstance: null },
  ])
    expect(() => bindStation(Object.assign({}, instance, change))).toThrow();
  fields.paused.value = false;
  expect(() => bindStation(instance)).toThrow(/paused/);
  delete fields.drawdown;
  expect(() => bindStation(instance)).toThrow(/drawdown/);
  vm.properties[0].type = "boolean";
  expect(() => bindStation(instance)).toThrow(/water/);
});
it("only attempts Rive for an available export in full motion mode", () => {
  expect(useRive(true, false)).toBe(true);
  expect(useRive(true, true)).toBe(false);
  expect(useRive(false, false)).toBe(false);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
it.each([404, 200])(
  "keeps SVG on missing or corrupt response (%s)",
  async (status) => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("fetch", async () => new Response("broken", { status }));
    const ready = vi.fn();
    const renderer = mountRive({} as HTMLCanvasElement, ready);
    await vi.waitFor(() => expect(ready).toHaveBeenCalledWith(false));
    renderer.cleanup();
    expect(ready).toHaveBeenCalledTimes(1);
    expect(console.warn).toHaveBeenCalled();
  },
);
it("aborts a pending mount once and ignores late errors after navigation", async () => {
  const pending = Promise.withResolvers<Response>();
  const request = vi.fn(() => pending.promise);
  vi.stubGlobal("fetch", request);
  const ready = vi.fn();
  const renderer = mountRive({} as HTMLCanvasElement, ready);
  renderer.cleanup();
  renderer.cleanup();
  expect(request).toHaveBeenCalledWith("/rive/brewing.riv", {
    signal: expect.objectContaining({ aborted: true }),
  });
  pending.reject(new Error("late failure"));
  await Promise.resolve();
  await Promise.resolve();
  expect(ready.mock.calls).toEqual([[false]]);
});
it("bounds a stalled load and keeps SVG", () => {
  vi.useFakeTimers();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("fetch", () => new Promise(() => {}));
  const ready = vi.fn();
  mountRive({} as HTMLCanvasElement, ready);
  vi.advanceTimersByTime(12000);
  expect(ready.mock.calls).toEqual([[false]]);
});

it("resizes only a visible changed surface and releases the observer and player once", async () => {
  const { instance, session, fields } = fixture();
  const cleanup = vi.fn(),
    disconnect = vi.fn(),
    resize = vi.fn();
  let measure!: () => void;
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        measure = callback;
      }
      observe() {}
      disconnect = disconnect;
    },
  );
  vi.stubGlobal(
    "window",
    Object.assign(new EventTarget(), { devicePixelRatio: 3 }),
  );
  vi.stubGlobal("fetch", async () => new Response("RIVE test header only"));
  vi.doMock("@rive-app/canvas/rive.wasm?url", () => ({
    default: "local.wasm",
  }));
  vi.doMock("@rive-app/canvas", () => ({
    RuntimeLoader: { setWasmUrl: vi.fn(), setWasmFallbackUrl: vi.fn() },
    Rive: class {
      constructor(options: { onLoad: () => void }) {
        Object.assign(this, instance, {
          cleanup,
          resizeDrawingSurfaceToCanvas: resize,
        });
        options.onLoad();
      }
    },
  }));
  try {
    const canvas = {
      width: 480,
      height: 300,
      clientWidth: 0,
      clientHeight: 0,
      getBoundingClientRect() {
        return { width: this.clientWidth, height: this.clientHeight };
      },
    };
    const ready = vi.fn();
    const owner = mountRive(canvas as HTMLCanvasElement, ready);
    session.advance(0, true, false);
    owner.update(session.visual);
    await vi.waitFor(() => expect(ready).toHaveBeenCalledWith(true));
    expect(fields.pouring.value).toBe(true);
    measure();
    expect(resize).not.toHaveBeenCalled();
    Object.assign(canvas, { clientWidth: 320, clientHeight: 200 });
    measure();
    expect(resize).toHaveBeenCalledWith(2);
    Object.assign(canvas, { width: 640, height: 400 });
    measure();
    owner.cleanup();
    owner.cleanup();
    measure();
    expect(resize).toHaveBeenCalledTimes(1);
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(disconnect).toHaveBeenCalledTimes(1);
    expect(ready.mock.calls).toEqual([[true], [false]]);
  } finally {
    vi.doUnmock("@rive-app/canvas");
    vi.doUnmock("@rive-app/canvas/rive.wasm?url");
  }
});
