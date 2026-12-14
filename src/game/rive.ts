import type { Renderer, StationFrame as Visual } from "./renderer";
import type { Rive } from "@rive-app/canvas";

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
const station = {
  file: "brewing",
  artboard: "BrewingStation",
  machine: "BrewingController",
  model: "BrewingVM",
  width: 480,
  height: 300,
  defaults,
};
export const character = {
  file: "customer",
  artboard: "CustomerCharacter",
  machine: "CustomerController",
  model: "CustomerVM",
  width: 240,
  height: 216,
  defaults: { customer: 0, pose: 0 },
};
type Contract<T> = Omit<typeof station, "defaults"> & { defaults: T };
export function bindStation(instance: Rive) {
  return bindModel(instance, station);
}
export function bindModel<T extends object>(instance: Rive, spec: Contract<T>) {
  const defaults = spec.defaults;
  const vm = instance.viewModelInstance;
  if (
    instance.activeArtboard !== spec.artboard ||
    instance.artboardWidth !== spec.width ||
    instance.artboardHeight !== spec.height ||
    !instance.stateMachineNames.includes(spec.machine) ||
    vm?.viewModelName !== spec.model
  )
    throw Error(
      "Invalid " + spec.artboard + " artboard, controller or view model",
    );
  const properties = vm.properties;
  const fields = (Object.keys(defaults) as (keyof T & string)[]).map((key) => {
    const expected = defaults[key];
    if (!properties.some((p) => p.name === key && p.type === typeof expected))
      throw Error("Invalid " + spec.model + " type: " + key);
    const field =
      typeof expected === "number" ? vm.number(key) : vm.boolean(key);
    if (!field || field.value !== expected)
      throw Error("Invalid " + spec.model + " field or default: " + key);
    return { key, field };
  });
  let previous = defaults;
  return (state: T) => {
    for (const { key, field } of fields)
      if (state[key] !== previous[key])
        field.value = state[key] as number | boolean;
    previous = state;
  };
}

// One owner for the whole session, including pending fetch and WASM startup.
export function mountRive(
  canvas: HTMLCanvasElement,
  ready: (value: boolean) => void,
) {
  return mountRenderer(canvas, ready, station);
}
export function mountRenderer<T extends object>(
  canvas: HTMLCanvasElement,
  ready: (value: boolean) => void,
  spec: Contract<T>,
): Renderer<T> {
  const controller = new AbortController();
  const { signal } = controller;
  let instance: Rive | undefined;
  let observer: ResizeObserver | undefined;
  let write: ReturnType<typeof bindModel<T>> | undefined;
  let latest = spec.defaults;
  let paused = false;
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
    globalThis.dispatchEvent?.(new Event("rive-unavailable"));
    console.warn(spec.artboard + " using SVG", error);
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
  function update(state: T, suspend = "paused" in state && !!state.paused) {
    const changed = paused !== suspend;
    paused = suspend;
    latest = state;
    if (!write || !instance) return;
    try {
      write(state);
      if (changed) paused ? instance.pause() : instance.play();
    } catch (error) {
      fail(error);
    }
  }
  function loaded() {
    if (signal.aborted || !instance) return;
    try {
      write = bindModel(instance, spec);
      write(latest);
      if (paused) instance.pause();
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
    const response = await fetch("/rive/" + spec.file + ".riv", { signal });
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
      artboard: spec.artboard,
      stateMachine: spec.machine,
      autoplay: true,
      autoBind: true,
      shouldDisableRiveListeners: true,
      onLoad: () => queueMicrotask(loaded),
      onLoadError: (e) => queueMicrotask(() => fail(e)),
    });
  }
  void load().catch(fail);
  return { update, suspend: (value) => update(latest, value), cleanup };
}
