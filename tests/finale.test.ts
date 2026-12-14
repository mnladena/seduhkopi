import { expect, it, vi, afterEach } from "vitest";
import { finaleMs } from "../src/game/rive";

// Exercise the Alpine controller and real Session clock without a DOM or GPU.
const { alpine, progress } = vi.hoisted(() => ({
  alpine: { data: vi.fn(), start: vi.fn() },
  progress: vi.fn(() => new Promise(() => {})),
}));
vi.mock("alpinejs", () => ({ default: alpine }));
vi.mock("../src/game/storage", () => ({ progress }));
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  progress.mockClear();
});
it.each(["auto", "low", "reduced", "system"])(
  "saves once before the %s finale, even with slow storage",
  async (mode) => {
    vi.stubGlobal("window", new EventTarget());
    let width = 0;
    vi.stubGlobal("document", {
      hidden: false,
      querySelector: () => ({ getBoundingClientRect: () => ({ width }) }),
      getElementById: () => ({}),
    });
    vi.stubGlobal("requestAnimationFrame", (fn: () => void) => setTimeout(fn, 16));
    vi.stubGlobal("cancelAnimationFrame", clearTimeout);
    vi.stubGlobal("matchMedia", () => ({ matches: mode === "system" }));
    vi.stubGlobal("sessionStorage", { setItem: vi.fn() });
    await import("../src/game/brewing");
    vi.useFakeTimers({
      toFake: [
        "performance",
        "setTimeout",
        "clearTimeout",
        "setInterval",
        "clearInterval",
      ],
    });
    const game = alpine.data.mock.calls[0][1]();
    Object.assign(game, {
      screen: "setup",
      first: false,
      ready: true,
      $refs: { canvas: { dataset: { rive: "no" } } },
      focus: vi.fn(),
    });
    game.settings.reduced = mode === "reduced";
    game.settings.quality = mode === "low" ? "low" : "auto";
    expect(game.simple).toBe(mode !== "auto");
    game.start();
    vi.advanceTimersByTime(500);
    expect(game.seconds).toBe(0);
    expect(game.stationReady).toBe(false);
    width = 480;
    vi.advanceTimersByTime(55100);
    expect(game.seconds).toBe(165);
    expect(progress).toHaveBeenCalledTimes(1);
    expect(game.completing).toBe(mode === "auto");
    vi.advanceTimersByTime(finaleMs);
    expect(game.screen).toBe("result");
    expect(game.completing).toBe(false);
    expect(progress).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
    game.destroy();
  },
);
