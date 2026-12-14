# Phase 8A renderer architecture

## Selection and ownership

The graphics function in [renderer.ts](../src/game/renderer.ts) gives system or player reduced motion priority. Low selects static SVG. Auto uses animated SVG. High requests the existing Rive exports. The v1 preferences key and the auto and low values remain valid. Changing reduced motion leaves the stored quality intact.

[Session.visual](../src/game/play.ts) supplies brewing state. The Alpine controller projects water, stage, pouring and completion into the inline station. The CSS renderer has no private simulation, player or animation clock. The same snapshot updates the optional Rive player. Both customer renderers consume the existing portrait pose and customer index. The generic Renderer contract covers the imperative player lifecycle. CSS lifetimes follow mounted elements and visibility.

## Readiness

1. Setup inserts the original station inline. Only High can start a Rive preview, with its normal visible introduction.
2. Start samples an already visible preview once. A 4 by 4 sample must contain at least four opaque warm pixels consistent with this art. Black, monochrome, detached, empty or unreadable canvases fall back to SVG. The sample is a heuristic specific to this palette. Recheck it when changing artwork. It does not edit the export or alter Rive playback.
3. Dispose of any unready player before beginning. No late load can promote SVG to Rive during a brew. An immediate retry or restored active ticket without a prepared preview uses SVG.
4. A pending animation frame checks for a nonzero station width and mounted pour control. The Session starts paused. Only after the check does sync establish the clock and enable input. Navigation cancels the pending frame. Each callback verifies its Session identity.
5. The existing 100 ms interval and input edge updates drive gameplay. The completion snapshot is retained for up to 650 ms. Saving begins before the finale.

## Lifecycle

The counter releases its player before recipe setup. A brewing result releases its player before returning to the counter. The 12 second Rive timeout, abortable fetch, post-import cancellation checks, binding validation, resize observer and capped device pixel ratio remain in [rive.ts](../src/game/rive.ts). Cleanup aborts listeners, disconnects the observer and releases the instance. Shared dynamic imports and runtime initialization can finish after cancellation. Their results cannot revive a disposed owner.

Manual pause, dialogs and background events stop the clock and release pouring. CSS keyframes pause under the still class. Transitions settle immediately. Rive suspends playback. Reduced motion releases the optional player. The guest phase timers remain owned by the existing order controller. Pose changes may occur while backgrounded. Returning from a hidden tab rechecks visibility and save ownership.

## Offline boundary

The static page includes all six portraits and the station. The worker precaches the page, CSS, entry, dialogue and other core assets. It skips redundant standalone copies of the inlined art. Rive JS, WASM and binary exports remain optional, integrity checked and cached on demand. A core-only offline install can play in Auto. High falls back to SVG when the optional resources are unavailable. No save schema, gameplay rule or package dependency changed.

## Phase 8B offline verification

The worker checks the core separately from optional files. Only High asks the worker to verify the cached Rive group during a readiness check. The probe reads local responses and cannot trigger a download. The app exposes an optional-animation warning after a player failure or when offline without full High coverage. Selecting High can still render an individually cached scene. Auto and Low issue no Rive requests. The station readiness gate and native timing remain unchanged. See [offline recovery](OFFLINE_RELIABILITY.md).
