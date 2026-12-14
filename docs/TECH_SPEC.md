# Architecture
Pure Brew class owns timing and scoring; Alpine owns UI and session lifecycle; IndexedDB stores gold; Rive adapter is optional presentation. Astro static output at origin root. No CDN runtime assets; bundle WASM locally. Service worker precaches the core and caches animation assets on demand; native app uses packaged assets. Target 10Hz state updates, pause on hidden, cap elapsed delta, pointer capture and cancellation. Profile release on 2–3GB RAM Android; target stable 30 FPS minimum and 60 where possible, measure frame times, memory and thermal behavior. Keep one canvas; avoid large textures, filters and excessive DOM. Future: versioned save schema and native lifecycle plugin if required. IndexedDB stores gold. Local preferences are separate. Active brews are not persisted. Validate storage failures and update behavior.

## Phase 0 implementation

The Astro page checks for the exported animation at build time. Without it, the Alpine controller uses SVG and skips the Rive fetch. The build still emits the local runtime and WASM for verification. The worker excludes them from installation even with an export present. Native packages still include the full dist directory.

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

## Phase 3 gameplay

Session extends the same pure Brew domain used by tests. Input transitions and a 100 ms interval advance elapsed simulation time. No render loop controls gameplay. See [brewing rules](BREWING_SPEC.md) and [visual adapter](RIVE_SPEC.md). The journal uses the existing store and atomic reward writes. See [save schema](SAVE_SCHEMA.md) for same-tab retry and limits.

Measured after production builds with Node gzipSync per file. The local Phase 2 baseline includes a small line-ending difference from the earlier table. The station is embedded for CSS access, which increases HTML size. No new runtime packages, service worker changes or binary assets.

| Bytes | Phase 2 rebuilt | Phase 3 |
| --- | ---: | ---: |
| Entry JS | 74,838 | 83,262 |
| Entry JS gzip | 27,353 | 30,403 |
| CSS gzip | 2,206 | 2,835 |
| HTML gzip | 2,229 | 4,928 |
| Full dist raw | 2,921,777 | 2,940,934 |

The compressed JS increase is 3,050 bytes. Optional Rive chunks remain unchanged.

## Phase 4A source isolation

The [asset preparation kit](RIVE_ASSET_PREPARATION.md) lives in assets-source/rive/brewing. It has no application imports. The build-time existence check still points only to public/rive/brewing.riv. Keep candidates outside public until reviewed. Phase 4C resolves the original sizing mismatch.

| Local production measurement | Before preparation | After preparation |
| --- | ---: | ---: |
| Entry JS gzip | 30,403 | 30,403 |
| CSS gzip | 2,835 | 2,835 |
| HTML gzip | 4,930 | 4,930 |
| Full dist raw | 2,940,980 | 2,940,980 |

All 25 output paths and SHA-256 hashes matched across clean Astro builds on this checkout. The historical Phase 3 table differs by 46 raw bytes across the inline station and its standalone SVG. This local comparison uses the same checkout and line endings for both builds.

## Phase 4C runtime

See [renderer ownership and cache integrity](RIVE_RUNTIME_INTEGRATION.md), [CLI checks](RIVE_CLI_WORKFLOW.md) and [performance data](PERFORMANCE_BASELINE.md). The renderer consumes Session.visual. Completion starts storage immediately and ends the visual transition on a bounded timer. No domain, dependency or save schema changes.

## Phase 5

Pure TypeScript owns the customer catalog, deterministic tickets, legal transitions, evaluation and progression. Alpine drives screen changes and event handling. The existing Session still owns every brew. A shop order changes the commit point to Serve. [Persistence](SAVE_SCHEMA.md) uses one additional key without a database upgrade.

Both typed contracts use the same abortable renderer and local @rive-app/canvas WASM. The counter mounts on its own canvas element after Alpine inserts it. Reuse that player across consecutive visitors. Release it before opening setup. The station is disposed before service. [CustomerVM details](CUSTOMER_RIVE_SPEC.md) cover the rig.

The offline core includes the six small fallback portraits, counter scenery and bilingual dialogue chunk for first offline play. The worker hashes every .riv file and caches it only after a successful integrity-checked request. Only High requires warming both Rive assets online for offline Rive playback. Invalid files retain SVG gameplay.

## Local economy

The pure update function in storage.ts composes the existing journal and shop with economy.ts commands. IndexedDB serializes read, validation and write. The controller saves shop snapshots on input edges and at three simulated second intervals. Rendering and service worker updates own no economy data. The existing core precache covers the new SVGs and bundled product definitions. See [transaction boundaries](ECONOMY_SYSTEM.md).

## Phase 8A graphics

The [renderer architecture](RENDERER_ARCHITECTURE.md) supersedes earlier Auto loading rules. The same v1 settings key accepts auto, high and low. The station and six portraits ship inline. The worker skips their duplicate public files and retains its content hash and optional resource checks. Neither graphics mode nor animation state enters IndexedDB. Order recovery reads the saved Session snapshot before enabling input.

## Phase 8B web delivery

The [PWA specification](PWA_SPEC.md), [offline resource groups](OFFLINE_RELIABILITY.md) and [update lifecycle](UPDATE_STRATEGY.md) supersede earlier caching details. The production-only web controller owns browser installation prompts, service worker registration, online and visibility checks, and optional storage persistence requests. It uses the Alpine controller's abort signal. The browser worker uses release-specific integrity values for core and optional bytes. Root and /index.html share the same HTML response. Save storage remains independent. No native shell or dependency change.
