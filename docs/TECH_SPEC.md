# Architecture
Pure Brew class owns timing and scoring; Alpine owns UI and session lifecycle; IndexedDB stores gold; Rive adapter is optional presentation. Astro static output at origin root. No CDN runtime assets; bundle WASM locally. Service worker precaches build output; native app uses packaged assets. Target 10Hz state updates, pause on hidden, cap elapsed delta, pointer capture and cancellation. Profile release on 2–3GB RAM Android; target stable 30 FPS minimum and 60 where possible, measure frame times, memory and thermal behavior. Keep one canvas; avoid large textures, filters and excessive DOM. Future: versioned save schema and native lifecycle plugin if required. IndexedDB stores gold. Local preferences are separate. Active brews are not persisted. Validate storage failures and update behavior.

## Phase 0 implementation

The Astro page checks for the exported animation at build time. Without it, the Alpine controller uses SVG and skips the Rive fetch. The build still emits the local runtime and WASM for verification. The SVG-only worker excludes them from installation. Native packages still include the full dist directory.

The build generates origin-relative URLs using platform-aware paths. The worker uses a content hash for cache versions, serves installed assets first and falls back to the cached root for offline navigation. Close old tabs to let a waiting worker activate. The original IndexedDB identifier remains private to preserve saved gold across upgrades.

On a 2–3 GB Android device, test a release build with airplane mode enabled. Check cold start, pause while pouring, resume without additional water, and relaunch after scoring. Measure frame times, peak memory and package size. Compare the SVG baseline before enabling Rive.

## Phase 1 presentation

Astro renders the components at build time. The existing Alpine scope handles state, pointer events and focus after a panel change. CSS handles press feedback and reduced motion. The domain, 10 Hz update loop, saved gold and optional Rive loader remain unchanged. Screenshots live under docs, outside dist.

Measured with npm run build and Node gzipSync on individual files. Bytes exclude HTTP headers. Initial UI counts HTML, entry JS, CSS and SVGs referenced by image elements, excluding favicon, manifest and worker installation.

| Bytes | Phase 0 | Phase 1 |
| --- | ---: | ---: |
| Entry JS | 69,177 | 69,311 |
| Entry JS gzip | 25,062 | 25,090 |
| Initial UI gzip | 27,105 | 31,513 |
| Full dist including optional Rive, raw | 2,889,812 | 2,904,942 |

Phase 0 CSS was inline. Phase 1 CSS is 1,759 bytes gzipped. The worker caches local standalone SVGs for offline use and still excludes unused Rive bundles. Check [interaction requirements](UI_UX_SPEC.md) after layout changes.

## Phase 2 screens and storage

See [navigation](NAVIGATION_SPEC.md) and [localization](LOCALIZATION.md). The original brew-bloom database remains at version 1 with the save store and gold key. Reading a reward balance, adding gold and writing the result share one read-write transaction. Completion clears the timer and engine before starting the write. Reloading, viewing results and abandoning a brew never grant a reward. Failed writes display a warning. Only whole, safe, nonnegative balances are accepted.

Home, settings, setup, book and station use conditional mounting. Brewing and result share a metrics panel. One SVG shop scene replaces the station on Home. No new dependencies or worker changes. The production precache includes the new illustration.

Measured with the same Node gzipSync method on clean Phase 1 and Phase 2 builds. Raw Phase 1 dist on this checkout differs slightly from the historical table due to file line endings.

| Bytes | Phase 1 rebuilt | Phase 2 |
| --- | ---: | ---: |
| Entry JS | 69,311 | 74,838 |
| Entry JS gzip | 25,090 | 27,353 |
| CSS gzip | 1,759 | 2,206 |
| HTML gzip | 1,675 | 2,229 |
| Full dist raw | 2,904,977 | 2,921,729 |

Entry JS grew 2,263 compressed bytes. The new shop SVG is 1,836 bytes gzipped. Optional Rive chunks are unchanged.
