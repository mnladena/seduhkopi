# Brewing station contract · Phase 4C

[Source assets](../assets-source/rive/brewing/README.md) · [Editor guide](RIVE_EDITOR_GUIDE.md) · [Animation keys](RIVE_ANIMATION_SPEC.md) · [Controller](RIVE_STATE_MACHINE.md)

| Identifier | Exact value |
| --- | --- |
| Runtime file | public/rive/brewing.riv |
| Artboard | BrewingStation |
| Dimensions | 480 × 300, fixed 8:5, centered Contain |
| State machine | BrewingController |
| Artboard default view model | BrewingVM, exported default instance |

## Binding contract

[Session.visual](../src/game/play.ts) produces this snapshot. [bindStation](../src/game/rive.ts) looks up the exact property names using number or boolean according to the JavaScript value type and assigns their values. All eight are existing Phase 3 fields. Use one-way data flow from the game into the artboard. The view model must not feed gameplay, storage, ticks, scoring or rewards. No additional properties or legacy inputs are needed.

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

## Runtime validation

[Phase 4C runtime](RIVE_RUNTIME_INTEGRATION.md) enforces the contract before display, caches typed handles and writes changed fields only. Invalid contracts warn and select SVG. See [measured results](PERFORMANCE_BASELINE.md) and [build instructions](RIVE_BUILD_GUIDE.md).

## Phase 4B local export

[Editable RML](../assets-source/rive/brewing/authoring/scene.rml) contains the eleven motion timelines, six helper poses, seven concurrent layers and a clamped water clip. The host supplies seconds, stage and drawdown for context. Motion uses the remaining five fields. No scripts or embedded game logic.

From Git Bash at the repository root with [Rive CLI](https://rive.app/downloads) 1.14.1, run the following commands. Local export requires a signed-in session and replaces the runtime file. The current plan includes a Rive splash screen.

    cd assets-source/rive/brewing
    rive authoring --verify
    rive inspect authoring
    rive authoring --data=paused=false --data=water=125 --data=pouring=true --advance=21 --screenshot=preview.png
    rive authoring --publish=local --output-dir=../../../../public/rive

Check for a tipped kettle, continuous stream and half-full server. Repeat with paused=true or finished=true after the pour. The stream should disappear and kettle return upright. Rebuild from the repository root to refresh the offline cache.
