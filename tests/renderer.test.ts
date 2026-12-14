import { expect, it } from "vitest";
import { graphics, hasSceneColors, liquidScale, stationPainted } from "../src/game/renderer";
import { readSettings } from "../src/game/session";

it("uses native animation by default and only opts into Rive with High", () => {
  expect(graphics(readSettings(null), false)).toBe("native");
  for (const quality of ["auto", "low", "high"]) {
    const saved = readSettings(JSON.stringify({ quality, locale: "en-US" }));
    expect(saved.quality).toBe(quality);
    expect(graphics(saved, false)).toBe(
      quality === "high" ? "rive" : quality === "low" ? "static" : "native",
    );
    expect(graphics(saved, true)).toBe("static");
    expect(graphics({ ...saved, reduced: true }, false)).toBe("static");
  }
});

it("rejects blank, monochrome and disconnected setup previews", () => {
  const pixels = new Uint8ClampedArray(64);
  expect(hasSceneColors(pixels)).toBe(false);
  for (let i = 0; i < 16; i++)
    pixels.set(i % 2 ? [0, 0, 0, 255] : [255, 255, 255, 255], i * 4);
  expect(hasSceneColors(pixels)).toBe(false);
  for (let i = 0; i < 8; i++) pixels.set([230, 165, 110, 255], i * 4);
  expect(hasSceneColors(pixels)).toBe(true);
  expect(stationPainted({ isConnected: false } as HTMLCanvasElement)).toBe(false);
});

it("maps water to the server without visual overflow", () => {
  expect([-1, 0, 125, 225, 250, 500].map(liquidScale)).toEqual([0, 0, .5, .9, 1, 1]);
});
