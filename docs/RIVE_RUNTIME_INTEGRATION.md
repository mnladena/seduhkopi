# Brewing station runtime

## Ownership

[Session.visual](../src/game/play.ts) owns the eight [inputs](RIVE_SPEC.md). The 100 ms Alpine interval and input edges advance the existing monotonic simulation. SVG and the Rive adapter consume the same snapshot. No frame callback, animation or file event can award gold.

The Astro build checks for public/rive/brewing.riv. Setup, Home and Result never mount a player. In Auto, start with SVG, fetch the file, check HTTP status and the RIVE header, then import the installed canvas runtime and its matching local WASM URL. RuntimeLoader disables its secondary URL. Low, a saved motion preference or OS reduced motion skips the entire load. Turning on reduced motion during play disposes the renderer. Full motion can resume next session.

## Validating and rendering

[The adapter](../src/game/rive.ts) requests BrewingStation and the singular stateMachine BrewingController. It uses [auto-binding](https://rive.app/docs/runtimes/web/data-binding). Before showing a canvas, check the active artboard, dimensions, machine list, BrewingVM name, each property type, typed handle and original default. Apply the latest pending snapshot, then only changed values. The runtime export strips timeline names. Inspect individual named keys in the RML and check actual motion in the browser.

One session owns one canvas and one abort controller. CSS reserves 8:5 using 480 × 300 intrinsic dimensions. ResizeObserver and window resize handle layout and density changes. Skip hidden and unchanged surfaces. Cap backing density at 2 to limit pixel cost. A pause, modal or hidden page clears pouring and pauses playback. A visible paused station shows still SVG so the last rendered stream cannot freeze on screen.

Cleanup aborts the file fetch, disconnects observation, removes the resize listener, cancels the startup timeout and releases Rive. Imports and shared WASM loading may finish later. Aborted owners ignore callbacks. A failure or 12 second startup timeout logs a diagnostic and leaves SVG available. A new brew creates a fresh owner.

## Completion

At 165 simulated seconds, dispatch the terminal snapshot, stop the engine and input, stage the original pending reward and immediately start the IndexedDB transaction. The HUD becomes inert. Show a sage outline and localized completion text in both renderers. Allow 650 ms for the 500 ms glint animation before cleanup and Result. No animation event or storage promise gates this timeout. Back, backgrounding and simple graphics can end the transition early. Retry stays guarded by the original persistence state.

## Offline and updates

The static build hashes the contents and paths of the whole output, including the worker template. The worker installs the core atomically. Both / and /index.html share one cached document. The animation file, Rive JavaScript chunks and WASM are optional. The worker fetches each on demand with the build's SHA-256 integrity metadata and caches successful responses. A bad or missing response leaves the core usable. A failed optional cache write still returns the downloaded response.

Warm a controlled page by brewing once online per build. An offline first brew with an incomplete animation cache uses SVG. After network recovery reload to retry failed module loads. A new worker waits for old clients to close before activating and discarding older game caches. It never clears IndexedDB. Native packaging uses dist directly.

## Browser checks

Use a fresh Chrome profile, localhost at the origin root and the production build. Inspect Cache Storage and Network before and after the first brew. Reload offline. Start, hold, cancel, pause, resume, background the tab and complete the recipe. Check the glint before Result, then retry and abandon. Check one reward and journal entry after reload. Repeat in Low and with motion reduction. For failure injection, use an empty optional cache and serve 404, damaged bytes or incomplete WASM. Restore valid files before retrying. See [measurements and limitations](PERFORMANCE_BASELINE.md).
