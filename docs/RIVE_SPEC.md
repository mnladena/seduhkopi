# Brewing station visual contract

Phase 4 requires a real export at public/rive/brewing.riv with artboard BrewingStation, state machine BrewingController and default bound view model BrewingVM. No binary is included. Retain lazy local WASM loading and the SVG fallback. Validate a real export against the installed canvas runtime and [Rive web data binding](https://rive.app/docs/runtimes/web/data-binding).

Session.visual supplies the following fields to updateStation. Missing properties are skipped for compatibility with the earlier four-field model.

| Property | Type | Meaning |
| --- | --- | --- |
| water | number | Cumulative grams, 0–250 |
| seconds | number | Simulated seconds, 0–165 |
| pouring | boolean | Held input during active simulation |
| finished | boolean | Terminal state |
| stage | number | Proposed addition, IDs 0–8 from [brewing](BREWING_SPEC.md) |
| blooming | boolean | Proposed addition, stage 0 |
| drawdown | boolean | Proposed addition, stage 7 |
| paused | boolean | Proposed addition, simulation suspended |

Finished takes precedence over pouring. Freeze motion while paused. The controller currently sends the final snapshot then cleans up the runtime and renders static results. Do not depend on a terminal animation playing before disposal. Retry mounts a fresh session.

Prepare independent background, kettle, handle, stream, dripper, grounds, server, fill and scale layers. Clamp visual fill to capacity. Keep paths simple and avoid heavy clipping. Test missing and invalid assets, playback, cleanup, touch cancellation, reduced motion, low graphics and offline use before enabling a release asset. Rendering cannot award points or change timing.
