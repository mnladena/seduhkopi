import type { Locale } from "./locale";
export type Screen =
  | "manage"
  | "home"
  | "setup"
  | "brewing"
  | "result"
  | "settings"
  | "book"
  | "counter"
  | "journal"
  | "inventory"
  | "market"
  | "recovery";
export type Settings = {
  locale: Locale;
  reduced: boolean;
  quality: "auto" | "high" | "low";
};
export const settingsKey = "seduh-kopi.settings.v1";

export function readSettings(raw: string | null): Settings {
  let value;
  try {
    value = JSON.parse(raw ?? "null");
  } catch {
    value = null;
  }
  return {
    locale: value?.locale === "en-US" ? "en-US" : "id-ID",
    reduced: value?.reduced === true,
    quality: value?.quality === "low" || value?.quality === "high" ? value.quality : "auto",
  };
}

export function backAction(screen: Screen, dialogOpen: boolean) {
  if (dialogOpen) return "dismiss";
  if (screen === "brewing") return "confirm";
  return screen === "home" ? "exit" : "home";
}

export const tutorialKey = "seduh-kopi.tutorial.v1";
export function tutorialSeen(raw: string | null) {
  return raw === "done" || raw === "skipped";
}
