import Alpine from "alpinejs";
import { Brew, windows, targets, standard, goal } from "./brew";
import { balance } from "./storage";
import { mountRive } from "./rive";
import {
  Capacitor,
  registerPlugin,
  type PluginListenerHandle,
} from "@capacitor/core";
import { messages, type Key } from "./locale";
import { backAction, readSettings, settingsKey, type Screen } from "./session";

Alpine.data("brewing", () => {
  let engine: Brew | null = null;
  let timer: ReturnType<typeof setInterval> | undefined;
  let last = 0;
  let rive: Awaited<ReturnType<typeof mountRive>> = null;
  let listener: Promise<PluginListenerHandle> | undefined;
  let returnFocus = "setup";
  let formatter: Intl.NumberFormat;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const options = { signal: events.signal };
  const warn = (e: BeforeUnloadEvent) => {
    e.preventDefault();
  };
  return {
    ...standard,
    screen: "home" as Screen,
    modal: "" as "" | "guide" | "reset" | "abandon",
    settings: readSettings(null),
    systemReduced: motion.matches,
    gold: 0,
    ready: false,
    water: 0,
    seconds: 0,
    score: 0,
    reward: 0,
    pouring: false,
    stage: 0,
    message: "" as Key | "",
    riveReady: false,
    get t(): Record<Key, string> {
      return messages[this.settings.locale];
    },
    get simple(): boolean {
      return (
        this.settings.reduced ||
        this.systemReduced ||
        this.settings.quality === "low"
      );
    },
    get running(): boolean {
      return this.screen === "brewing";
    },
    get finished(): boolean {
      return this.screen === "result";
    },
    get hint(): string {
      if (this.finished) return this.t.complete;
      if (this.stage < 0) return this.stage === -2 ? this.t.drain : this.t.rest;
      return (
        (this.stage === 0 ? this.t.bloom : this.t.pour) +
        " " +
        targets[this.stage].water +
        " g"
      );
    },
    grams() {
      return formatter.format(this.water) + " g";
    },
    language() {
      document.documentElement.lang = this.settings.locale;
      formatter = new Intl.NumberFormat(this.settings.locale, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      });
    },
    async init() {
      try {
        this.settings = readSettings(localStorage.getItem(settingsKey));
      } catch {
        this.message = "prefs";
      }
      this.language();
      this.$watch("settings", () => {
        this.language();
        try {
          localStorage.setItem(settingsKey, JSON.stringify(this.settings));
        } catch {
          this.message = "prefs";
        }
      });
      const sync = () => {
        this.systemReduced = motion.matches;
        this.sync();
      };
      motion.addEventListener("change", sync, options);
      for (const event of [
        "visibilitychange",
        "freeze",
        "resume",
        "pagehide",
        "pageshow",
      ])
        window.addEventListener(
          event,
          () => this.sync(event === "freeze" || event === "pagehide"),
          { ...options, capture: true },
        );
      window.addEventListener("popstate", () => this.back(true), options);
      if (
        Capacitor.getPlatform() === "android" &&
        Capacitor.isPluginAvailable("App")
      ) {
        const app = registerPlugin<{
          addListener(
            event: "backButton",
            fn: () => void,
          ): Promise<PluginListenerHandle>;
          exitApp(): Promise<void>;
        }>("App");
        listener = app.addListener("backButton", () => {
          if (this.screen === "home") void app.exitApp();
          else this.back();
        });
      }
      try {
        this.gold = await balance();
      } catch {
        this.message = "storage";
      }
      this.ready = true;
    },
    focus(id: string) {
      this.$nextTick(() => document.getElementById(id)?.focus());
    },
    open(screen: "setup" | "settings" | "book") {
      if (this.running || this.modal) return;
      if (this.screen === "home") {
        returnFocus = screen;
        history.pushState({ seduh: true }, "");
      }
      this.screen = screen;
      this.focus(screen === "setup" ? "dose" : screen + "-title");
    },
    back(popped = false) {
      const action = backAction(this.screen, !!this.modal);
      if (action === "exit") return;
      if (popped && action !== "home") history.pushState({ seduh: true }, "");
      if (action === "dismiss") return this.dismiss();
      if (action === "confirm") return this.ask("abandon");
      if (!popped) {
        history.back();
        return;
      }
      this.screen = "home";
      this.focus(returnFocus);
    },
    ask(kind: "guide" | "abandon" | "reset") {
      this.modal = kind;
      this.sync();
      this.$nextTick(() => {
        (this.$refs.dialog as HTMLDialogElement).showModal();
      });
    },
    dismiss() {
      const previous = this.modal;
      (this.$refs.dialog as HTMLDialogElement).close();
      this.modal = "";
      this.sync();
      if (this.running) this.focus("pour");
      else if (previous === "guide" || previous === "reset") this.focus(previous);
    },
    async confirm() {
      const kind = this.modal;
      if (kind === "abandon") {
        this.stop();
        this.screen = "setup";
      }
      this.dismiss();
      if (kind === "abandon") this.back();
      if (kind === "reset") {
        this.ready = false;
        try {
          this.gold = await balance("reset");
          this.message = "cleared";
        } catch {
          this.message = "failed";
        }
        this.ready = true;
        if (this.screen === "settings") this.focus("reset");
      }
    },
    start() {
      if (!this.ready || !(this.screen === "setup" || this.finished)) return;
      engine = new Brew({
        dose: this.dose,
        temperature: this.temperature,
        grind: this.grind,
      });
      this.screen = "brewing";
      this.stage = this.water = this.seconds = 0;
      if (this.message === "cleared") this.message = "";
      this.focus("pour");
      window.addEventListener("beforeunload", warn);
      this.sync();
      const canvas = this.$refs.canvas as HTMLCanvasElement;
      if (canvas.dataset.rive === "yes" && !this.simple) {
        const active = engine;
        void mountRive(canvas)
          .then((result) => {
            if (engine !== active || this.simple) {
              result?.cleanup();
              return;
            }
            rive = result;
            this.riveReady = !!result;
            if (document.hidden || this.modal) rive?.pause();
            this.$nextTick(() => rive?.resizeDrawingSurfaceToCanvas());
          })
          .catch(() => {
            this.riveReady = false;
          });
      }
    },
    sync(inactive = false) {
      this.release();
      clearInterval(timer);
      if (this.simple) {
        rive?.cleanup();
        rive = null;
        this.riveReady = false;
      }
      if (!engine || inactive || document.hidden || this.modal) {
        rive?.pause();
        return;
      }
      rive?.play();
      last = performance.now();
      timer = setInterval(() => this.tick(), 100);
    },
    tick() {
      if (!engine || document.hidden || this.modal) return;
      const now = performance.now();
      engine.pouring = this.pouring;
      engine.tick(Math.min(0.25, (now - last) / 1000) * 3);
      last = now;
      this.water = engine.water;
      this.seconds = engine.seconds;
      this.stage =
        this.seconds >= goal.time
          ? -2
          : windows.findIndex(
              ([a, b]) => this.seconds >= a && this.seconds < b,
            );
      const vm = rive?.viewModelInstance;
      const w = vm?.number("water");
      if (w) w.value = this.water;
      const s = vm?.number("seconds");
      if (s) s.value = this.seconds;
      const p = vm?.boolean("pouring");
      if (p) p.value = engine.pouring;
      const f = vm?.boolean("finished");
      if (f) f.value = engine.finished;
      if (!engine.finished) return;
      this.score = engine.score();
      this.reward = Math.round(this.score / 5);
      this.stop();
      this.screen = "result";
      this.ready = false;
      void balance(this.reward)
        .then((total) => {
          this.gold = total;
        })
        .catch(() => {
          this.gold += this.reward;
          this.message = "failed";
        })
        .finally(() => {
          this.ready = true;
          if (this.finished) this.focus("again");
        });
    },
    stop() {
      engine = null;
      clearInterval(timer);
      this.release();
      window.removeEventListener("beforeunload", warn);
      rive?.cleanup();
      rive = null;
      this.riveReady = false;
    },
    hold(e: PointerEvent) {
      if (!this.running || this.modal || !e.isPrimary || e.button !== 0) return;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      this.pouring = true;
    },
    release() {
      this.pouring = false;
    },
    destroy() {
      this.stop();
      events.abort();
      void listener?.then((handle) => handle.remove());
    },
  };
});
Alpine.start();
if (
  !Capacitor.isNativePlatform() &&
  import.meta.env.PROD &&
  "serviceWorker" in navigator
)
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("/sw.js").catch(console.warn);
  });
