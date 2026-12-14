import { describe, expect, it } from "vitest";
import { messages } from "../src/game/locale";
import { readSettings, backAction } from "../src/game/session";
import { validGold } from "../src/game/storage";
import {
  Brew,
  standard,
  goal,
  ratio,
  windows,
  targets,
  duration,
} from "../src/game/brew";

describe("preferences", () => {
  it.each([null, "{", "null", '{"locale":"fr","quality":"unknown","reduced":1}'])(
    "defaults safely for %s",
    (raw) => {
      expect(readSettings(raw)).toEqual({
        locale: "id-ID",
        quality: "auto",
        reduced: false,
      });
    },
  );
  it("round trips preferences", () => {
    const settings = { locale: "en-US", quality: "low", reduced: true };
    expect(readSettings(JSON.stringify(settings))).toEqual(settings);
  });
  it("provides both languages for every key", () => {
    expect(Object.keys(messages["en-US"]).sort()).toEqual(
      Object.keys(messages["id-ID"]).sort(),
    );
    for (const dict of Object.values(messages))
      expect(Object.values(dict).every((v) => v.trim().length > 0)).toBe(true);
    expect(messages["id-ID"].setup).toBe("Mulai menyeduh");
    expect(messages["en-US"].setup).toBe("Start brewing");
  });
});
describe("back navigation", () => {
  it("closes a dialog before leaving its screen", () => {
    expect(backAction("brewing", true)).toBe("dismiss");
    expect(backAction("settings", true)).toBe("dismiss");
    expect(backAction("brewing", false)).toBe("confirm");
  });
  it("returns to Home from inactive screens", () => {
    for (const screen of ["result", "book", "settings", "setup"] as const)
      expect(backAction(screen, false)).toBe("home");
    expect(backAction("home", false)).toBe("exit");
  });
});
it("keeps legacy whole gold and rejects corrupt balances", () => {
  expect(validGold(19)).toBe(19);
  for (const value of [
    -1,
    NaN,
    1.2,
    Infinity,
    null,
    "10",
    Number.MAX_SAFE_INTEGER + 1,
  ])
    expect(validGold(value)).toBe(0);
});
it("matches the V60 book to the original perfect brew", () => {
  expect(goal.water).toBe(225);
  expect(ratio).toBe(15);
  const brew = new Brew(standard);
  windows.forEach(([start, end], i) => {
    expect(targets[i].time).toBe(end);
    brew.tick(start - brew.seconds);
    brew.pouring = true;
    brew.tick((targets[i].water - brew.water) / 4.5);
    brew.pouring = false;
  });
  brew.tick(duration - brew.seconds);
  expect(brew.finished).toBe(true);
  expect(brew.score()).toBe(100);
});
