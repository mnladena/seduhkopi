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
        instance.resizeDrawingSurfaceToCanvas();
        resolve(instance);
      },
      onLoadError: () => {
        instance.cleanup();
        resolve(null);
      },
    });
  });
}
