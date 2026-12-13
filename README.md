# Seduh Kopi

**seduh kopi.**
Every brew tells a story.

A cozy V60 simulator for web and PWA, with Capacitor configured for Android. The current interface is English. Indonesian is planned.

Use Node 22 and npm from the repository root.

```sh
npm ci
npm run check
npm test
npm run build
npm run preview
```

Use `npm run dev` for development. Serve the production build at the origin root over localhost or HTTPS. Wait for service worker control, disconnect and reload. Development does not install the worker.

Start with 15 g, 93 ?C and medium grind. Hold the pour button or focus it and hold Space. Release at 45, 105, 165 and 225 g during the indicated windows. Time runs at 3?. At 165 simulated seconds, check quality and gold, then brew again. IndexedDB stores gold only.

The station uses local SVG. A real `public/rive/brewing.riv` is optional and requires a rebuild. Android packages `dist` without registering the worker. No native project is included.

See [brand](docs/BRAND_GUIDELINES.md), [design](docs/GDD.md), [architecture](docs/TECH_SPEC.md), [Android](docs/CAPACITOR.md), [roadmap](docs/ROADMAP.md) and [tasks](docs/TASKS.md).
