type InstallPrompt = Event & { prompt(): Promise<unknown> };
type Report = {
  state: "offlineReady" | "incomplete" | "cacheFailure";
  optional: boolean;
};

function inspect(worker: ServiceWorker, repair: boolean, high: boolean) {
  return new Promise<Report>((resolve, reject) => {
    const { port1, port2 } = new MessageChannel();
    const timeout = setTimeout(() => {
      port1.close();
      reject(new Error("Offline check timeout"));
    }, 15000);
    port1.onmessage = ({ data }) => {
      clearTimeout(timeout);
      port1.close();
      resolve(data);
    };
    worker.postMessage({ type: "inspect", repair, high }, [port2]);
  });
}

export function offlineApp() {
  let invitation: InstallPrompt | undefined;
  let registration: ServiceWorkerRegistration | undefined;
  let sequence = 0;
  let high = () => false;
  return {
    enabled: false,
    canPersist: false,
    protection: "" as "" | "retained" | "bestEffort",
    async protect() {
      this.canPersist = false;
      try {
        this.protection = (await navigator.storage.persist())
          ? "retained"
          : "bestEffort";
      } catch {
        this.protection = "bestEffort";
      }
    },
    installed: false,
    canInstall: false,
    waiting: false,
    updateFailed: false,
    offline: false,
    optional: false,
    animationFailed: false,
    state: "preparing" as Report["state"] | "preparing",
    async install() {
      const prompt = invitation;
      invitation = undefined;
      this.canInstall = false;
      if (!prompt) return;
      try {
        await prompt.prompt();
      } catch {
        /* Manual instructions stay available. */
      }
    },
    async check(repair = false) {
      const id = ++sequence;
      this.offline = !navigator.onLine;
      const worker = navigator.serviceWorker?.controller;
      if (!worker) {
        this.state = !navigator.serviceWorker
          ? "cacheFailure"
          : registration?.installing
            ? "preparing"
            : "incomplete";
        return;
      }
      if (repair) this.state = "preparing";
      try {
        const report = await inspect(worker, repair, high());
        if (id !== sequence) return;
        this.state = report.state;
        this.optional = report.optional;
        if (report.optional) this.animationFailed = false;
      } catch {
        if (id === sequence) this.state = "cacheFailure";
      }
    },
    async retry() {
      if (!navigator.serviceWorker?.controller) {
        location.reload();
        return;
      }
      await this.check(true);
      if (navigator.onLine)
        await registration?.update().catch(() => {
          this.updateFailed = true;
        });
    },
    async start(signal: AbortSignal, needsRive = () => false) {
      high = needsRive;
      this.enabled = true;
      if (
        typeof navigator.storage?.persisted === "function" &&
        typeof navigator.storage.persist === "function"
      )
        void navigator.storage
          .persisted()
          .then((value) => {
            this.canPersist = !value;
            if (value) this.protection = "retained";
          })
          .catch(() => {
            this.protection = "bestEffort";
          });
      this.offline = !navigator.onLine;
      const display = matchMedia("(display-mode: standalone)");
      const installed = () => {
        this.installed = true;
        invitation = undefined;
        this.canInstall = false;
      };
      if (
        display.matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone
      )
        installed();
      const options = { signal };
      display.addEventListener(
        "change",
        () => {
          if (display.matches) installed();
        },
        options,
      );
      window.addEventListener(
        "beforeinstallprompt",
        (event) => {
          if (this.installed) return;
          event.preventDefault();
          invitation = event as InstallPrompt;
          this.canInstall = true;
        },
        options,
      );
      window.addEventListener("appinstalled", installed, options);
      window.addEventListener(
        "rive-unavailable",
        () => {
          this.animationFailed = true;
        },
        options,
      );
      const sw = navigator.serviceWorker;
      if (!sw) {
        this.state = "cacheFailure";
        return;
      }
      const refresh = () => {
        void this.check();
      };
      sw.addEventListener("controllerchange", refresh, options);
      window.addEventListener("offline", refresh, options);
      window.addEventListener(
        "online",
        () => {
          void this.check(true);
        },
        options,
      );
      document.addEventListener(
        "visibilitychange",
        () => {
          if (!document.hidden) refresh();
        },
        options,
      );
      try {
        registration =
          (await sw.getRegistration("/")) ??
          (await sw.register("/sw.js", { updateViaCache: "none" }));
        const reg = registration;
        const watch = () => {
          const next = reg.installing;
          if (!next) return;
          next.addEventListener(
            "statechange",
            () => {
              if (next.state === "installed" && reg.active) {
                this.waiting = true;
                this.updateFailed = false;
              }
              if (next.state === "redundant") {
                if (reg.active) this.updateFailed = true;
                else this.state = "incomplete";
              }
            },
            options,
          );
        };
        reg.addEventListener("updatefound", watch, options);
        watch();
        this.waiting = !!reg.waiting && !!reg.active;
        if (sw.controller) refresh();
        else if (!reg.installing && !reg.active) this.state = "incomplete";
      } catch {
        this.state = "cacheFailure";
      }
    },
  };
}
