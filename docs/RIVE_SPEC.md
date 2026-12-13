# Brewing station contract · Phase 4B

[Source assets](../assets-source/rive/brewing/README.md) · [Editor guide](RIVE_EDITOR_GUIDE.md) · [Animation keys](RIVE_ANIMATION_SPEC.md) · [Controller](RIVE_STATE_MACHINE.md)

| Identifier | Exact value |
| --- | --- |
| Runtime file | public/rive/brewing.riv |
| Artboard | BrewingStation |
| Dimensions | 480 × 300, fixed 8:5, centered Contain |
| State machine | BrewingController |
| Artboard default view model | BrewingVM, exported default instance |

## Binding contract

[Session.visual](../src/game/play.ts) produces this snapshot. [updateStation](../src/game/rive.ts) looks up the exact property names using number or boolean according to the JavaScript value type and assigns their values. All eight are existing Phase 3 fields. Use one-way data flow from the game into the artboard. The view model must not feed gameplay, storage, ticks, scoring or rewards. No additional properties or legacy inputs are needed.

| Property | Type | New Session | Range and interpretation |
| --- | --- | --- | --- |
| water | Number | 0 | 0–250 g. Use clamp(water / 250, 0, 1) for fill. The 225 g target is 90% |
| seconds | Number | 0 | 0–165 simulated seconds, fractional. Normalize by 165 if needed. The display timer stays in HTML |
| stage | Number | 0 | Integer 0–8. Compare exact IDs. Never interpolate IDs or infer stage from an animation |
| pouring | Boolean | false | True while the input owns a live pour. Can remain true at capacity |
| finished | Boolean | false | True at 165 s. Overrides held input |
| blooming | Boolean | true | Exactly stage 0. Require positive water for bubbles |
| drawdown | Boolean | false | Exactly stage 7. Drips can continue |
| paused | Boolean | true | Constructor starts suspended. First active advance clears this flag. Modal, manual pause and hidden app set it again |

Set the exported defaults to the New Session column. To preview motion, turn paused off in a test instance. The runtime may receive its first snapshot after several stages. Support a wet, mid-brew or already paused initial snapshot without requiring earlier transitions.

## Stages

The source [boundaries](../src/game/brew.ts) are the flattened pour windows plus duration. Start is inclusive. End is exclusive except the terminal value.

| ID | Seconds | Meaning | Cumulative target |
| --- | --- | --- | --- |
| 0 | 0–10 | Bloom | 45 g |
| 1 | 10–40 | Rest | — |
| 2 | 40–55 | Pour 1 | 105 g |
| 3 | 55–70 | Rest | — |
| 4 | 70–85 | Pour 2 | 165 g |
| 5 | 85–100 | Rest | — |
| 6 | 100–115 | Pour 3 | 225 g |
| 7 | 115–165 | Drawdown | — |
| 8 | 165 | Finished | — |

Do not multiply seconds again. The engine already runs at 3×. The [gameplay spec](BREWING_SPEC.md) permits off-window pouring. Use pouring for stream visibility, even on a rest.

## Runtime audit

Reviewed the installed @rive-app/canvas 2.59.0 declarations, [web data binding](https://rive.app/docs/runtimes/web/data-binding) and [local WASM loading](https://rive.app/docs/runtimes/web/preloading-wasm). Phase 4B defers canvas sizing until reveal.

| Area | Current behavior | Verification still needed with a real export |
| --- | --- | --- |
| Availability | [Astro](../src/pages/index.astro) checks file existence at build time. Missing file leaves inline SVG and skips the request. Adding a file enables the attempt on rebuild | Only put a verified export at the final path |
| Lazy loading | Fetch first. Reject non-OK, HTML and fewer than 16 bytes. Dynamic imports load canvas and the local WASM URL. RuntimeLoader sets that URL and disables the secondary fallback URL | Test actual network trace, invalid data and CSP in the target WebView |
| Initialization | Named artboard and machine, autoplay and autoBind enabled. [Rive auto-binding](https://rive.app/docs/runtimes/web/data-binding) uses the artboard default instance | A successful load does not validate VM name or fields. Null VM or missing fields are silently skipped. Confirm all eight types and values before trusting the canvas |
| Synchronization | [Alpine](../src/game/brewing.ts) writes the latest snapshot after load, on ticks and on input or pause edges. No interpolation of game values | Verify late mount, rapid taps and property paths. Unknown or invalid VM data may leave a loaded canvas visually inert |
| Sizing | Initial canvas attributes are 360 × 260. CSS reserves 8:5. Alpine resizes after reveal | Check rotation and DPR changes on device. No resize observer |
| Cleanup | Load error cleans up and resolves null. Rejected mounts keep SVG. Stale sessions dispose late results. Pause stops playback. Low graphics and reduced motion bypass or dispose it | Test races, memory after retries and pause while loading. Fetch is not canceled when the session exits |
| Completion | Last snapshot sent immediately before cleanup. Result screen uses SVG | Completion animation may never render. Do not delay rewards. A visible finale needs a separate lifecycle decision |
| Offline | [Precache](../scripts/precache.mjs) omits Rive JS and WASM when no binary exists, and includes those assets with a real binary. Native builds package dist directly | Test actual .riv and WASM offline reload and native cold launch after export |

No .riv or editor test is part of Phase 4A. No browser check with the SVG fallback establishes Rive compatibility.

## Phase 4B local export

[Editable RML](../assets-source/rive/brewing/authoring/scene.rml) contains the eleven motion timelines, six helper poses, seven concurrent layers and a clamped water clip. The host supplies seconds, stage and drawdown for context. Motion uses the remaining five fields. No scripts or embedded game logic.

From Git Bash at the repository root with [Rive CLI](https://rive.app/downloads) 1.14.1, run the following commands. Local export requires a signed-in session and replaces the runtime file. The current plan includes a Rive splash screen.

    cd assets-source/rive/brewing
    rive authoring --verify
    rive inspect authoring
    rive authoring --data=paused=false --data=water=125 --data=pouring=true --advance=21 --screenshot=preview.png
    rive authoring --publish=local --output-dir=../../../../public/rive

Check for a tipped kettle, continuous stream and half-full server. Repeat with paused=true or finished=true after the pour. The stream should disappear and kettle return upright. Rebuild from the repository root to refresh the offline cache.
