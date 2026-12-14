# Seduh Kopi

**seduh kopi.**
Every brew tells a story.

A cozy coffee shop and V60 simulator for web and PWA, with Capacitor configured for Android. New players start in Indonesian. Choose English on Home or in Settings.

Use Node 22 and npm from the repository root.

```sh
npm ci
npm run check
npm test
npm run build
npm run preview
```

Use `npm run dev` for development. Serve the production build at the origin root over localhost or HTTPS. Wait for service worker control, disconnect and reload. Development does not install the worker.

Choose Practice brewing to set up the V60. Start with 15 g, 93 °C and medium grind. Hold the pour button or focus it and hold Space. Release at 45, 105, 165 and 225 g during the indicated windows. Time runs at 3×. At 165 simulated seconds, check quality and gold, then brew again. Retry uses the current recipe. Edit recipe returns to setup. IndexedDB stores gold and localStorage stores preferences. Reset progress asks before clearing gold, journal, customer records, inventory and active orders.

Choose Guided brew during first setup or replay it from Recipe book. Hold to pour and release at the displayed weight. Pause freezes the clock. Open Point deductions after a brew to see how the score was calculated. Recipe book also contains your Brew journal, with lifetime statistics and the last 20 completed sessions.

See the [brewing rules](docs/BREWING_SPEC.md), [score calculation](docs/SCORING_SPEC.md), [tutorial](docs/TUTORIAL_SPEC.md) and [save format](docs/SAVE_SCHEMA.md).

See [navigation](docs/NAVIGATION_SPEC.md), [localization](docs/LOCALIZATION.md) and the [Home screen](docs/screenshots/phase2-home-390.png).

Auto animates the inline SVG station. High requests the [local Rive export](docs/RIVE_SPEC.md#phase-4b-local-export) during setup. Rebuild after changing the export. Android packages `dist` without registering the worker. No native project is included.

See [brand](docs/BRAND_GUIDELINES.md), [design](docs/GDD.md), [architecture](docs/TECH_SPEC.md), [Android](docs/CAPACITOR.md), [roadmap](docs/ROADMAP.md) and [tasks](docs/TASKS.md).

## Animated brewing

Auto works offline after core installation. Low and reduced motion retain static SVG feedback. High can show the Rive intro in setup and at the counter. Starting before the preview is ready keeps SVG for that brew. No CLI or account is needed for the normal build. See [renderer architecture](docs/RENDERER_ARCHITECTURE.md).

See [runtime behavior](docs/RIVE_RUNTIME_INTEGRATION.md), [CLI authoring](docs/RIVE_CLI_WORKFLOW.md), [local export](docs/RIVE_BUILD_GUIDE.md), [performance](docs/PERFORMANCE_BASELINE.md) and [recorded gameplay](docs/screenshots/phase4c-pour.webm).

## Coffee Shop Mode

Choose Open coffee shop to meet Ardi, Nisa, Pak Budi, Maya, Raka and Dimas. Accept or skip each V60 order. After brewing, choose Serve coffee to record the cup or Brew again to remake it. Quality determines gold. Satisfaction combines quality and order accuracy. Check Brew journal for visits and recent orders. Practice brewing keeps the original solo loop.

[Shop guide](docs/CUSTOMER_SYSTEM.md) · [Characters](docs/CUSTOMER_DESIGN.md) · [Rive contract](docs/CUSTOMER_RIVE_SPEC.md) · [Animation preview](docs/screenshots/phase5-cast.webm)

## Beans and stock

Start with 150 g Aceh Gayo. Visit Inventory to check grams and recent transactions. Coffee Market sells 100 g packs for earned gold. Unlock more origins by serving guests. Shop Start uses the chosen dose, including remakes. Choose Resume order after a reload. Practice remains free and pays the original reward. Run `npm run economy:simulate` for deterministic balance scenarios.

[Economy](docs/ECONOMY_SYSTEM.md) · [Stock](docs/INVENTORY_SYSTEM.md) · [Collection](docs/COFFEE_CATALOG.md) · [Recovery](docs/ACTIVE_ORDER_RECOVERY.md) · [Simulation](docs/ECONOMY_BALANCING.md)

## Install and play offline

Serve the production build at the origin root over HTTPS or localhost. On Home, open **Pasang & main luring** or **Install & play offline**. Wait for **Siap dimainkan luring** or **Ready for offline play** before disconnecting. The first visit needs a network connection. Install from the button when offered or use the browser instructions.

Close all tabs and installed windows after saving to activate a waiting update. Reopen to continue. If the download is incomplete, reconnect and run the repair control on Home. Clearing browser data can erase progress.

See [installation and Chrome test commands](docs/PWA_SPEC.md), [offline recovery](docs/OFFLINE_RELIABILITY.md) and [safe updates](docs/UPDATE_STRATEGY.md).
