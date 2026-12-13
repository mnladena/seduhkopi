# BrewingStation motion sheet

These are manual authoring instructions for the [kit](../assets-source/rive/brewing/README.md). The SVGs have no embedded timelines. Use 60 keys-per-second snapping as a time ruler. Times below are real milliseconds with frame counts in parentheses, independent of the accelerated game clock. One-shot holds the last pose until another state takes over. Do not enable frame stepping. See [timelines](https://rive.app/docs/editor/animate-mode/timeline), [keys](https://rive.app/docs/editor/animate-mode/keys) and [easing](https://rive.app/docs/editor/animate-mode/interpolation-easing).

## Conventions

Position is a delta in artboard units from the [registered design pose](RIVE_ASSET_PREPARATION.md), rotation is degrees clockwise, scale is a pair of factors and alpha is normalized. Multiply factors by 100 in percentage fields. An omitted channel stays at position (0,0), rotation 0°, scale (1,1) and its design opacity. Do not key unowned channels. Omitted values within a track retain the preceding value. Endpoints below are exact. Use linear interpolation unless marked out (cubic ease-out), in (cubic ease-in) or smooth (cubic ease-in-out).

## Kettle

| Timeline | Duration and playback | Keys | Entry and exit |
| --- | --- | --- | --- |
| Idle | 1000 ms (60), loop | Kettle rotation at 0 and 1000 = 0°. Static hold, no bobbing | Entry and reset. Exit immediately on press. Can also use the first pose as a static state to avoid idle playback |
| Kettle_Tilt | 183.33 ms (11), one-shot | Rotation 0 ms = 0°, 100 ms = −4.8°, 183.33 ms = −6°. Out | Press. Hold last pose while held. Release interrupts from any frame |
| Kettle_Return | 200 ms (12), one-shot | Rotation 0 ms = −6°, 100 ms = −1.2°, 200 ms = 0°. Out | Release. Return to Idle at 100% unless pressed again |

All four kettle pieces move together about (240.72,52.52). No other channel changes. Validate a reversal at 50 ms with the crossfades in [state machine](RIVE_STATE_MACHINE.md).

## Stream

Keep WaterStream independent of Kettle. Scale from its top origin. Its design shape is about 76 units long.

| Timeline | Duration and playback | Keys as time, scale, alpha | Entry and exit |
| --- | --- | --- | --- |
| Water_Start | 100 ms (6), one-shot | 0 (0.65,0.02) 0, 50 (0.85,0.68) 0.8, 100 (1,1) 1. Out | Press. At 100% enter Flow if still held. Release can interrupt before full length |
| Water_Flow | 600 ms (36), loop | 0 (1,1) 1, 150 (0.94,1) 0.95, 300 (1.04,1) 1, 450 (0.97,1) 0.96, 600 (1,1) 1. Smooth | Loop only during a live pour. No sideways travel |
| Water_Stop | 83.33 ms (5), one-shot | 0 (1,1) 1, 33.33 (0.55,1) 0.52, 83.33 (0.08,1) 0. Out | Release after full flow. End hidden. Early release during Start blends directly to hidden to avoid flashing a full ribbon |

A visual tail adds no water. Pause and finish take priority over these fades. Position and rotation stay fixed.

## Bed and extraction

| Timeline | Duration and playback | Keys | Entry and exit |
| --- | --- | --- | --- |
| Grounds_Wet | 300 ms (18), one-shot | WetGrounds alpha 0 ms = 0, 100 ms = 0.6, 300 ms = 1. Out. DryGrounds stays opaque underneath | First positive water, even after bloom. Hold wet through rests and completion. Only reset at zero water |
| Blooming | 1200 ms (72), loop | BloomingBubbles at 0 ms Δ(0,0) scale (0.85,0.8) alpha 0, 300 ms Δ(0,−0.5) (1,1) 0.9, 700 ms Δ(0,−1) (1.04,1.12) 0.6, 1000 ms Δ(0,−1.5) (1,1) 0, 1200 ms return to start invisible. Smooth | Wet stage 0 only. Fade out in 100 ms at stage change. Never animate the wet overlay here |
| Coffee_Drip | 950 ms (57), loop | CoffeeDrops at 0 ms Δ(0,0) scale (0.65,0.55) alpha 0, 150 ms Δ(0,0) (1,1) 1, 450 ms Δ(0,5) (0.8,1.15) 1, 550 ms Δ(0,6) (0.9,0.8) 0, 950 ms return invisible to first pose. In on fall, linear alpha | Start after water arrives. Continue through rests and drawdown. Finish hides immediately. Keep bottom edge above y=205 |

Do not key the liquid on a timeline. Bind the separate FillWindow clip as described in [data binding](RIVE_SPEC.md). The drop is a stylized neck detail. Its motion does not measure extracted volume.

## Atmosphere and completion

| Timeline | Duration and playback | Keys | Entry and exit |
| --- | --- | --- | --- |
| Steam | 5600 ms (336), loop | Wisps only. 0 ms Δ(0,0) alpha 1, 2800 ms Δ(0,−4) alpha 0.55, 5600 ms Δ(0,0) alpha 1. Smooth | Run during the active session. Freeze or suppress on pause. Hold neutral on finish |
| Brew_Complete | 500 ms (30), one-shot | Glints only. Set their own group origin at (233.5,106). At 0 ms scale (1,1) alpha 0.65, 200 ms (1.025,1.025) 1, 500 ms (1,1) 0.65. Smooth | Trigger once on finished. No change to parent Steam, kettle or server. Reset on fresh session |

The current host disposes of Rive in the completion tick. Preview Brew_Complete in the editor. A visible runtime finale would require a separately reviewed lifecycle change. The game must never await a clip.

## Review

Scrub start, midpoint and end for every timeline. Compare first and last loop keys including alpha. Preview at 1× and half speed. Test a brief tap, a long hold and a release followed by immediate re-press. One frame of visible full-height water after a very short tap indicates an incorrect exit path. Keep motion limited to local transforms and opacity. Use SVG when low graphics or reduced motion is active.
