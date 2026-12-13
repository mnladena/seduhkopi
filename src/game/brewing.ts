import Alpine from "alpinejs";
import {
  duration,
  boundaries,
  targets,
  standard,
  goal,
  rewardFor,
} from "./brew";
import { progress } from "./storage";
import { emptyJournal, recover, type Entry } from "./journal";
import { Session, advice, cue } from "./play";
import { tutorialKey, tutorialSeen } from "./session";
import { mountRive, useRive, finaleMs } from "./rive";
import {
  Capacitor,
  registerPlugin,
  type PluginListenerHandle,
} from "@capacitor/core";
import { messages, type Key } from "./locale";
import { backAction, readSettings, settingsKey, type Screen } from "./session";

Alpine.data("brewing", () => {
  let engine: Session | null = null;
  let timer: ReturnType<typeof setInterval> | undefined;
  let pointer: number | "key" | null = null;
  const pendingKey = "seduh-kopi.pending.v1";
  let pending: Entry | null = null;
  let finale: ReturnType<typeof setTimeout> | undefined;
  let rive: ReturnType<typeof mountRive> | null = null;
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
    journal: emptyJournal(),
    best: false,
    unsaved: false,
    duration,
    hidden: false,
    guided: false,
    first: true,
    paused: false,
    adviceKey: "precise" as Key,
    losses: {} as Record<string, number>,
    ready: false,
    water: 0,
    seconds: 0,
    score: 0,
    reward: 0,
    pouring: false,
    stage: 0,
    message: "" as Key | "",
    riveReady: false,
    completing: false,
    get showCanvas(): boolean {
      return this.riveReady && !this.paused && !this.hidden && !this.modal;
    },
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
      if (this.paused) return this.t.paused;
      if (this.finished || this.stage === 8) return this.t.complete;
      if (this.stage === 7) return this.t.draining;
      if (this.stage % 2) return this.t.waiting;
      return (
        (this.stage ? this.t.pouring + " " + this.stage / 2 : this.t.blooming) +
        " · " +
        targets[this.stage / 2].water +
        " g"
      );
    },
    get instruction(): string {
      if (this.paused)
        return this.stage === 7
          ? this.t.draining
          : this.stage % 2
            ? this.t.waiting
            : this.t.pour + " " + targets[this.stage / 2].water + " g";
      return this.t[cue(this.stage, this.water, this.pouring)];
    },
    get lesson(): string {
      return this.stage === 0
        ? this.t.guideBloom
        : this.stage === 7
          ? this.t.guideDrain
          : this.stage % 2
            ? this.t.guideRest
            : this.t.guidePour;
    },
    get stageProgress(): number {
      const from = boundaries[this.stage];
      return this.stage === 8
        ? 1
        : (this.seconds - from) / (boundaries[this.stage + 1] - from);
    },
    get until(): number {
      return boundaries[this.stage + 1] ?? 0;
    },
    clock(seconds: number) {
      return (
        Math.floor(seconds / 60) +
        ":" +
        String(Math.floor(seconds % 60)).padStart(2, "0")
      );
    },
    number(value: number) {
      return formatter.format(value);
    },
    grams() {
      return this.number(this.water) + " g";
    },
    summary(water = goal.water) {
      return (
        this.dose +
        " g · " +
        this.temperature +
        " °C · " +
        this.t[this.grind] +
        " · " +
        this.t.ratio +
        " 1:" +
        this.number(water / this.dose)
      );
    },
    get tip(): string {
      return this.dose !== standard.dose
        ? this.t.doseTip
        : this.temperature !== standard.temperature
          ? this.t.heatTip
          : this.grind !== standard.grind
            ? this.t.grindTip
            : this.t.instructions;
    },
    tutorial(done = false) {
      this.first = false;
      this.guided = false;
      try {
        localStorage.setItem(tutorialKey, done ? "done" : "skipped");
      } catch {
        this.message = "prefs";
      }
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
        this.first = !tutorialSeen(localStorage.getItem(tutorialKey));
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
        const data = await progress();
        this.gold = data.gold;
        this.journal = data.journal;
        if (data.invalid) this.message = "storage";
        else {
          try {
            pending = recover(sessionStorage.getItem(pendingKey), data.journal);
          } catch {
            this.message = "prefs";
          }
        }
      } catch {
        this.message = "storage";
      }
      this.ready = true;
      if (pending) await this.save();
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
      this.guided = false;
      this.screen = screen;
      this.focus(screen === "setup" ? "dose" : screen + "-title");
    },
    back(popped = false) {
      if (this.completing) this.result();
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
      if (!this.modal) return;
      this.$nextTick(() => {
        if (this.modal) (this.$refs.dialog as HTMLDialogElement).showModal();
      });
    },
    dismiss() {
      const previous = this.modal;
      (this.$refs.dialog as HTMLDialogElement).close();
      this.modal = "";
      this.sync();
      if (this.running) this.focus(this.paused ? "pause" : "pour");
      else if (previous === "guide" || previous === "reset")
        this.focus(previous);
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
          const data = await progress("reset");
          this.gold = 0;
          this.journal = data.journal;
          pending = null;
          try {
            sessionStorage.removeItem(pendingKey);
          } catch {
            this.message = "prefs";
          }
          this.unsaved = false;
          this.message = "cleared";
        } catch {
          this.message = "failed";
        }
        this.ready = true;
        if (this.screen === "settings") this.focus("reset");
      }
    },
    start() {
      if (pending || !this.ready || !(this.screen === "setup" || this.finished))
        return;
      this.paused = false;
      this.best = false;
      if (this.finished) this.guided = false;
      if (this.first && !this.guided) this.tutorial();
      engine = new Session({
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
      if (useRive(canvas.dataset.rive === "yes", this.simple)) {
        rive = mountRive(canvas, (value) => {
          this.riveReady = value;
        });
        rive.update(engine.visual);
      }
    },
    sync(inactive = false) {
      this.hidden = inactive || document.hidden;
      if (this.completing && (this.hidden || this.simple)) return this.result();
      pointer = null;
      clearInterval(timer);
      if (!engine) return;
      const paused = !!(
        inactive ||
        document.hidden ||
        this.modal ||
        this.paused
      );
      this.tick(false, paused);
      if (!engine) return;
      if (this.simple) {
        rive?.cleanup();
        rive = null;
        this.riveReady = false;
      }
      if (paused) return;

      timer = setInterval(() => this.tick(), 100);
    },
    togglePause() {
      this.paused = !this.paused;
      this.sync();
      if (!this.paused) this.focus("pour");
    },
    tick(pouring = engine?.pouring, paused = engine?.paused) {
      if (!engine) return;
      engine.advance(performance.now(), pouring, paused);
      const visual = engine.visual;
      this.water = visual.water;
      this.seconds = visual.seconds;
      this.pouring = visual.pouring;
      this.stage = visual.stage;
      rive?.update(visual);
      if (!engine.finished) return;
      this.score = engine.score();
      this.reward = rewardFor(this.score);
      this.losses = engine.penalties();
      this.adviceKey = advice(engine);
      this.stop(true);
      if (this.modal) this.dismiss();
      if (this.guided) this.tutorial(true);

      const at = Date.now();
      pending = {
        id: at + "-" + crypto.getRandomValues(new Uint32Array(2)).join("-"),
        at,
        score: this.score,
        water: this.water,
      };
      try {
        sessionStorage.setItem(
          pendingKey,
          JSON.stringify({
            entry: pending,
            epoch: this.journal.epoch,
            count: this.journal.count,
          }),
        );
      } catch {
        this.message = "prefs";
      }
      void this.save();
      this.completing = true;
      if (this.simple || this.hidden) this.result();
      else finale = setTimeout(() => this.result(), finaleMs);
    },
    result() {
      if (!this.completing) return;
      this.stop();
      this.screen = "result";
      if (this.ready) this.focus(this.unsaved ? "save" : "again");
    },
    async save() {
      if (!pending || !this.ready) return;
      this.ready = false;
      try {
        const data = await progress(pending);
        this.gold = data.gold;
        this.journal = data.journal;
        this.best = data.best;
        pending = null;
        try {
          sessionStorage.removeItem(pendingKey);
        } catch {
          this.message = "prefs";
        }
        this.unsaved = false;
        if (this.message === "failed") this.message = "";
      } catch {
        this.unsaved = true;
        this.message = "failed";
      }
      this.ready = true;
      if (this.finished) this.focus(this.unsaved ? "save" : "again");
    },
    stop(keepFinalFrame = false) {
      clearTimeout(finale);
      this.completing = false;
      engine = null;
      pointer = null;
      this.pouring = false;
      this.paused = false;
      clearInterval(timer);
      window.removeEventListener("beforeunload", warn);
      if (keepFinalFrame && this.riveReady) return;
      rive?.cleanup();
      rive = null;
      this.riveReady = false;
    },
    hold(e: PointerEvent | KeyboardEvent) {
      if (!engine || engine.paused || pointer !== null || this.modal) return;
      if ("pointerId" in e) {
        if (!e.isPrimary || e.button !== 0) return;
        try {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch {
          return;
        }
        pointer = e.pointerId;
      } else {
        if (e.repeat) return;
        pointer = "key";
      }
      this.tick(true);
    },
    release(e?: PointerEvent | KeyboardEvent) {
      if (
        pointer === null ||
        (e && pointer !== ("pointerId" in e ? e.pointerId : "key"))
      )
        return;
      pointer = null;
      this.tick(false);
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
