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
import {
  customers,
  orderFor,
  emptyShop,
  evaluate,
  transition,
  portrait,
  type Phase,
  type CustomerId,
  type Order,
} from "./customer";
import { character, mountRive, mountRenderer, useRive, finaleMs } from "./rive";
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
  let guest: ReturnType<
    typeof mountRenderer<typeof character.defaults>
  > | null = null;
  let sceneTimer: ReturnType<typeof setTimeout> | undefined;
  let visitToken = 0;
  let speaking = false;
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
    order: null as Order | null,
    shop: emptyShop(),
    phase: "completed" as Phase,
    evaluation: null as ReturnType<typeof evaluate> | null,
    lines: null as typeof import("./dialogue").dialogue | null,
    portraitReady: false,
    get speech(): string[] {
      return this.lines && this.order
        ? this.lines[this.settings.locale][this.order.customer.id]
        : [];
    },
    customerName(id: CustomerId) {
      return customers.find((c) => c.id === id)?.name;
    },
    releasePortrait() {
      guest?.cleanup();
      guest = null;
      this.portraitReady = false;
    },
    showGuest(canvas: HTMLCanvasElement) {
      this.$nextTick(() => {
        if (!this.order || this.screen !== "counter" || guest || this.simple)
          return;

        if (!canvas.isConnected || canvas.dataset.rive !== "yes") return;
        guest = mountRenderer(
          canvas,
          (value) => {
            this.portraitReady = value;
          },
          character,
        );
        this.animateGuest();
      });
    },
    animateGuest() {
      if (this.simple) {
        this.releasePortrait();
        return;
      }
      if (this.order)
        guest?.update(
          {
            customer: this.order.index,
            pose:
              this.phase === "ordering" && !speaking
                ? 0
                : portrait(this.phase, this.evaluation?.satisfaction ?? 0),
          },
          this.hidden || !!this.modal,
        );
    },
    go(next: Phase) {
      this.phase = transition(this.phase, next);
      this.animateGuest();
    },
    async visit() {
      if (
        !this.ready ||
        pending ||
        this.modal ||
        !(
          this.screen === "home" ||
          (this.phase === "completed" && this.screen === "counter")
        )
      )
        return;
      const token = ++visitToken;
      this.ready = false;
      try {
        this.lines = (await import("./dialogue")).dialogue;
        const data = await progress("visit");
        if (token !== visitToken) return;
        this.shop = data.shop;
        this.journal = data.journal;
        this.gold = data.gold;
        if (this.screen === "home") {
          returnFocus = "counter";
          history.pushState({ seduh: true }, "");
        }
        this.order = orderFor(data.shop.encounters, data.journal.epoch);
        this.evaluation = null;
        this.screen = "counter";
        speaking = true;
        this.go("arriving");

        this.focus("guest-title");
        const greet = () => {
          if (this.phase === "arriving") {
            this.go("ordering");
            this.focus("accept");
            if (!this.simple)
              sceneTimer = setTimeout(() => {
                speaking = false;
                if (this.phase === "ordering") this.animateGuest();
              }, 4600);
          }
        };
        if (this.simple) greet();
        else sceneTimer = setTimeout(greet, 450);
      } catch {
        this.message = "storage";
        if (this.screen === "counter") history.back();
      } finally {
        this.ready = true;
      }
    },
    nextGuest() {
      if (
        !this.ready ||
        this.modal ||
        !(this.phase === "ordering" || this.phase === "reaction")
      )
        return;
      clearTimeout(sceneTimer);
      this.go("leaving");
      const leave = () => {
        if (this.phase !== "leaving") return;
        this.phase = transition(this.phase, "completed");
        void this.visit();
      };
      if (this.simple) leave();
      else sceneTimer = setTimeout(leave, 320);
    },
    prepare() {
      if (this.phase !== "ordering" && this.phase !== "serving") return;
      clearTimeout(sceneTimer);
      this.go("accepted");
      this.releasePortrait();
      this.open("setup");
    },
    serve() {
      if (
        !this.order ||
        !this.evaluation ||
        this.phase !== "serving" ||
        pending ||
        !this.ready ||
        this.modal
      )
        return;
      this.go("saving");
      const { id, visit, customer } = this.order;
      this.commit({
        id,
        at: Date.now(),
        score: this.score,
        water: this.water,
        delivery: {
          visit,
          customer: customer.id,
          satisfaction: this.evaluation.satisfaction,
        },
      });
    },
    leaveCounter() {
      clearTimeout(sceneTimer);
      visitToken++;
      this.releasePortrait();
      if (this.order && this.phase !== "completed") {
        this.go(
          ["reaction", "leaving", "saving"].includes(this.phase)
            ? "completed"
            : "abandoned",
        );
      }
      this.order = null;
      this.evaluation = null;
    },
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
    margin(n: number) {
      return n ? " ±" + (Number.isInteger(n) ? n : this.number(n)) : "";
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
        this.shop = data.shop;
        if (data.invalid) this.message = "storage";
        else {
          try {
            pending = recover(
              sessionStorage.getItem(pendingKey),
              data.journal,
              data.shop,
            );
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
    open(screen: "setup" | "settings" | "book" | "journal") {
      if (this.running || this.modal || !this.ready) return;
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
      const activeOrder =
        this.order && ["accepted", "brewing", "serving"].includes(this.phase);
      const action = backAction(
        activeOrder ? "brewing" : this.screen,
        !!this.modal,
      );
      if (action === "exit") return;
      if (popped && action !== "home") history.pushState({ seduh: true }, "");
      if (action === "dismiss") return this.dismiss();
      if (action === "confirm") return this.ask("abandon");
      if (!popped) {
        history.back();
        return;
      }
      this.leaveCounter();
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
      if (this.screen === "counter") this.focus("serve");
      else if (this.screen === "setup" && previous === "abandon")
        this.focus("dose");
      else if (this.running) this.focus(this.paused ? "pause" : "pour");
      else if (previous === "guide" || previous === "reset")
        this.focus(previous);
    },
    async confirm() {
      const kind = this.modal;
      if (kind === "abandon") {
        this.stop();
        this.leaveCounter();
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
          this.shop = data.shop;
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
      if (this.order) this.go("brewing");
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
      if (this.screen === "counter") this.animateGuest();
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

      if (this.order)
        this.evaluation = evaluate(this.order, {
          dose: this.dose,
          grind: this.grind,
          temperature: this.temperature,
          water: this.water,
          score: this.score,
        });
      else {
        const at = Date.now();
        this.commit({
          id: at + "-" + crypto.getRandomValues(new Uint32Array(2)).join("-"),
          at,
          score: this.score,
          water: this.water,
        });
      }
      this.completing = true;
      if (this.simple || this.hidden) this.result();
      else finale = setTimeout(() => this.result(), finaleMs);
    },
    commit(entry: Entry) {
      pending = entry;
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
    },
    result() {
      if (!this.completing) return;
      this.stop();
      if (this.order) {
        this.go("serving");
        this.screen = "counter";

        this.focus("serve");
        return;
      }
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
        this.shop = data.shop;
        this.best = data.best;
        if (this.phase === "saving" && this.order) {
          this.go("reaction");
          this.focus("next-guest");
        }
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
      if (this.unsaved) this.focus("save");
      else if (this.finished) this.focus("again");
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
      this.leaveCounter();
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
