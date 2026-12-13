import type { Session } from "./play";
import type { Rive } from "@rive-app/canvas";
// Optional adapter: only load runtime when a real asset exists.
export async function mountRive(canvas: HTMLCanvasElement) {
  const response = await fetch("/rive/brewing.riv");
  if (
    !response.ok ||
    response.headers.get("content-type")?.includes("text/html")
  )
    return null;
  const buffer = await response.arrayBuffer();
  if (buffer.byteLength < 16) return null;
  const { Rive, RuntimeLoader } = await import("@rive-app/canvas");
  const { default: wasm } = await import("@rive-app/canvas/rive.wasm?url");
  RuntimeLoader.setWasmUrl(wasm);
  RuntimeLoader.setWasmFallbackUrl(null);
  return await new Promise<Rive | null>((resolve) => {
    let instance: Rive;
    instance = new Rive({
      buffer,
      canvas,
      artboard: "BrewingStation",
      stateMachines: "BrewingController",
      autoplay: true,
      autoBind: true,
      onLoad: () => {
        // Alpine resizes after revealing the canvas. Hidden bounds are zero.
        resolve(instance);
      },
      onLoadError: () => {
        instance.cleanup();
        resolve(null);
      },
    });
  });
}

export function updateStation(instance: Rive, state: Session["visual"]) {
  const vm = instance.viewModelInstance;
  if (!vm) return;
  for (const [key, value] of Object.entries(state)) {
    if (typeof value === "number") {
      const field = vm.number(key);
      if (field) field.value = value;
    } else {
      const field = vm.boolean(key);
      if (field) field.value = value;
    }
  }
}
