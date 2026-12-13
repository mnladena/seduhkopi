import Alpine from "alpinejs";
import { Brew, windows, targets } from "./brew";
import type { Grind } from "./brew";
import { loadGold, saveGold } from "./storage";
import { mountRive } from "./rive";
import { Capacitor } from "@capacitor/core";
Alpine.data("brewing", () => {
  let engine: Brew | null = null;
  let timer: ReturnType<typeof setInterval> | undefined;
  let last = 0;
  let rive: Awaited<ReturnType<typeof mountRive>> = null;
  let visibility: () => void;
  let disposed = false;
  return {
    dose: 15,
    temperature: 93,
    grind: "medium" as Grind,
    gold: 0,
    ready: false,
    running: false,
    finished: false,
    pouring: false,
    water: 0,
    seconds: 0,
    score: 0,
    message: "",
    riveReady: false,
    hint: "Bloom: 45 g by 10 s",
    async init() {
      visibility = () => {
        this.pouring = false;
        last = performance.now();
        if (document.hidden) rive?.pause();
        else rive?.play();
      };
      for (const event of ["visibilitychange", "freeze", "resume"])
        document.addEventListener(event, visibility);
      try {
        this.gold = await loadGold();
      } catch {
        this.message = "Local save unavailable.";
      }
      this.ready = true;
      const canvas = this.$refs.canvas as HTMLCanvasElement;
      if (disposed || canvas.dataset.rive !== "yes") return;
      try {
        const result = await mountRive(canvas);
        if (disposed) {
          result?.cleanup();
          return;
        }
        rive = result;
        this.riveReady = !!rive;
        this.$nextTick(() => rive?.resizeDrawingSurfaceToCanvas());
      } catch {
        this.riveReady = false;
      }
    },
    start() {
      engine = new Brew({
        dose: this.dose,
        temperature: this.temperature,
        grind: this.grind,
      });
      this.running = true;
      this.$nextTick(() => this.$refs.pour.focus());
      last = performance.now();
      timer = setInterval(() => {
        const now = performance.now();
        const dt = Math.min(0.25, (now - last) / 1000) * 3;
        last = now;
        if (document.hidden || !engine) return;
        engine.pouring = this.pouring;
        engine.tick(dt);
        this.water = engine.water;
        this.seconds = engine.seconds;
        const i = windows.findIndex(
          ([a, b]) => this.seconds >= a && this.seconds < b,
        );
        this.hint =
          i >= 0 ? `Pour to ${targets[i].water} g` : "Rest / drawdown";
        const vm = rive?.viewModelInstance;
        const w = vm?.number("water");
        if (w) w.value = this.water;
        const s = vm?.number("seconds");
        if (s) s.value = this.seconds;
        const p = vm?.boolean("pouring");
        if (p) p.value = engine.pouring;
        const f = vm?.boolean("finished");
        if (f) f.value = engine.finished;
        if (engine.finished) {
          clearInterval(timer);
          this.running = false;
          this.finished = true;
          this.$nextTick(() => this.$refs.again.focus());
          this.pouring = false;
          this.score = engine.score();
          this.gold += Math.round(this.score / 5);
          void saveGold(this.gold).catch(() => {
            this.message = "Could not save progress.";
          });
        }
      }, 100);
    },
    hold(e: PointerEvent) {
      if (!this.running || !e.isPrimary || e.button !== 0) return;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      this.pouring = true;
    },
    release() {
      this.pouring = false;
    },
    reset() {
      this.finished = false;
      this.$nextTick(() => this.$refs.start.focus());
      this.water = 0;
      this.seconds = 0;
      this.hint = "Bloom: 45 g by 10 s";
      const f = rive?.viewModelInstance?.boolean("finished");
      if (f) f.value = false;
    },
    destroy() {
      disposed = true;
      clearInterval(timer);
      for (const event of ["visibilitychange", "freeze", "resume"])
        document.removeEventListener(event, visibility);
      rive?.cleanup();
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
