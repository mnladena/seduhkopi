import type { Session } from "./play";
import type { Settings } from "./session";

export type StationFrame = Session["visual"];
export interface Renderer<T> {
  update(frame: T, suspended?: boolean): void;
  suspend(value: boolean): void;
  cleanup(): void;
}

export function graphics(settings: Settings, systemReduced: boolean) {
  if (systemReduced || settings.reduced || settings.quality === "low") return "static";
  return settings.quality === "high" ? "rive" : "native";
}

export function liquidScale(water: number) {
  return Math.max(0, Math.min(1, water / 250));
}

// A loaded player can still be presenting its monochrome introduction.
// Sample the visible setup preview once, at handoff. Never modify its pixels.
export function stationPainted(canvas: HTMLCanvasElement) {
  if (!canvas?.isConnected || !canvas.clientWidth || !canvas.clientHeight) return false;
  try {
    const sample = document.createElement("canvas");
    sample.width = sample.height = 4;
    const ctx = sample.getContext("2d");
    if (!ctx) return false;
    ctx.drawImage(canvas, 0, 0, 4, 4);
    return hasSceneColors(ctx.getImageData(0, 0, 4, 4).data);
  } catch {
    return false;
  }
}

export function hasSceneColors(pixels: Uint8ClampedArray) {
  let warm = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] > 220 && pixels[i] > 100 && pixels[i] - pixels[i + 2] > 20)
      warm++;
  }
  return warm >= 4;
}
