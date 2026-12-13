import type { Session } from "./play";
import type { Rive } from "@rive-app/canvas";

type Visual = Session["visual"];
const defaults: Visual = {
  water: 0,
  seconds: 0,
  stage: 0,
  pouring: false,
  finished: false,
  blooming: true,
  drawdown: false,
  paused: true,
};
export const finaleMs = 650;
export function useRive(available: boolean, simple: boolean) {
  return available && !simple;
}

// Resolve and validate once. Only write changed inputs on subsequent ticks.
export function bindStation(instance: Rive) {
  const vm = instance.viewModelInstance;
  if (
    instance.activeArtboard !== "BrewingStation" ||
    instance.artboardWidth !== 480 ||
    instance.artboardHeight !== 300 ||
    !instance.stateMachineNames.includes("BrewingController") ||
    vm?.viewModelName !== "BrewingVM"
  )
    throw Error("Invalid BrewingStation artboard, controller or view model");
  const properties = vm.properties;
  const fields = (Object.keys(defaults) as (keyof Visual)[]).map((key) => {
    const expected = defaults[key];
    if (!properties.some((p) => p.name === key && p.type === typeof expected))
      throw Error("Invalid BrewingVM type: " + key);
    const field =
      typeof expected === "number" ? vm.number(key) : vm.boolean(key);
    if (!field || field.value !== expected)
      throw Error("Invalid BrewingVM field or default: " + key);
    return { key, field };
  });
  let previous = defaults;
  return (state: Visual) => {
    for (const { key, field } of fields)
      if (state[key] !== previous[key]) field.value = state[key];
    previous = state;
  };
}

// One owner for the whole session, including pending fetch and WASM startup.
export function mountRive(
  canvas: HTMLCanvasElement,
  ready: (value: boolean) => void,
) {
  const controller = new AbortController();
  const { signal } = controller;
  let instance: Rive | undefined;
  let observer: ResizeObserver | undefined;
  let write: ReturnType<typeof bindStation> | undefined;
  let latest: Visual = defaults;
  const timeout = setTimeout(() => fail(Error("Rive load timeout")), 12000);
  function cleanup() {
    if (signal.aborted) return;
    controller.abort();
    clearTimeout(timeout);
    observer?.disconnect();
    write = undefined;
    ready(false);
    instance?.cleanup();
    instance = undefined;
  }
  function fail(error: unknown) {
    if (signal.aborted) return;
    console.warn("BrewingStation using SVG", error);
    cleanup();
  }
  function resize() {
    if (!instance || !canvas.clientWidth || !canvas.clientHeight) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (
      canvas.width === Math.floor(rect.width * ratio) &&
      canvas.height === Math.floor(rect.height * ratio)
    )
      return;
    try {
      instance.resizeDrawingSurfaceToCanvas(ratio);
    } catch (error) {
      fail(error);
    }
  }
  function update(state: Visual) {
    const changed = latest.paused !== state.paused;
    latest = state;
    if (!write || !instance) return;
    try {
      write(state);
      if (changed) state.paused ? instance.pause() : instance.play();
    } catch (error) {
      fail(error);
    }
  }
  function loaded() {
    if (signal.aborted || !instance) return;
    try {
      write = bindStation(instance);
      write(latest);
      if (latest.paused) instance.pause();
      // Alpine reveals the canvas after readiness. Ignore zero hidden bounds.
      observer = new ResizeObserver(resize);
      observer.observe(canvas);
      window.addEventListener("resize", resize, { signal });
      clearTimeout(timeout);
      ready(true);
    } catch (error) {
      fail(error);
    }
  }
  // Optional adapter: only load runtime when a real asset exists.
  async function load() {
    const response = await fetch("/rive/brewing.riv", { signal });
    if (!response.ok) throw Error("Rive HTTP " + response.status);
    const buffer = await response.arrayBuffer();
    if (
      buffer.byteLength < 16 ||
      new DataView(buffer).getUint32(0) !== 0x52495645
    )
      throw Error("Invalid RIVE header");
    if (signal.aborted) return;
    const [{ Rive, RuntimeLoader }, { default: wasm }] = await Promise.all([
      import("@rive-app/canvas"),
      import("@rive-app/canvas/rive.wasm?url"),
    ]);
    if (signal.aborted) return;
    RuntimeLoader.setWasmUrl(wasm);
    RuntimeLoader.setWasmFallbackUrl(null);
    instance = new Rive({
      buffer,
      canvas,
      artboard: "BrewingStation",
      stateMachine: "BrewingController",
      autoplay: true,
      autoBind: true,
      shouldDisableRiveListeners: true,
      onLoad: () => queueMicrotask(loaded),
      onLoadError: (e) => queueMicrotask(() => fail(e)),
    });
  }
  void load().catch(fail);
  return { update, cleanup };
}
