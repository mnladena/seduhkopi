# BrewingController

Create one machine on BrewingStation. Use the default BrewingVM instance. The host writes all eight properties. No listeners, score events, timers, rewards, input polling or two-way bindings belong in this machine.

## Ownership

Each row is a parallel state machine layer except FillWindow, which is a direct binding. The graph names below are local state labels. Static poses are single-key helper timelines if needed. The eleven authored motion clips are specified in [timelines](RIVE_ANIMATION_SPEC.md). Layer order must not decide which property wins. See [Rive layers](https://rive.app/docs/editor/state-machine/state-machine) and [transition conditions](https://rive.app/docs/editor/state-machine/transitions).

| Layer | Exclusive properties | Graph |
| --- | --- | --- |
| Kettle | Kettle rotation | Entry into Idle. Held enters Kettle_Tilt. Released enters Kettle_Return. At full return enter Idle. A new press interrupts return |
| Water | WaterStream scale and opacity | Entry into Off (alpha 0). Held enters Water_Start then Water_Flow at 100%. Release from Start goes straight to Off. Release from Flow enters Water_Stop then Off at 100%. Re-press from Stop enters Start |
| Bed | WetGrounds opacity | Entry Dry (0). Positive water enters Grounds_Wet and holds its final pose. Zero water resets Dry. Never re-enter on each pour |
| Bloom | BloomingBubbles transform and opacity | Entry Hidden. Wet and blooming enters Blooming. Exit to Hidden on dry, end of bloom or completion |
| Drips | CoffeeDrops transform and opacity | Entry Hidden. Wet and unfinished enters Coffee_Drip. Keep the loop through drawdown. Dry or finished returns to Hidden |
| Liquid | FillWindow vertical scale only | No graph or timeline. Map water directly, including during drawdown. Keep the last fill at completion |
| Vapour | Wisps translation and opacity | Entry still pose. Active enters Steam. Finish returns to still. Do not animate its parent |
| Finish | Glints scale and opacity | Entry quiet pose (1,1), alpha 0.65. Finished enters Brew_Complete once. Hold the end until finished becomes false |

## Conditions and precedence

These are conditions on existing fields, not additional properties. Add multiple tests to a transition for conjunction. For alternatives draw separate directed transitions. Use explicit source states to avoid an Any State loop restarting the same clip.

1. **Finished** has highest priority. From every nonterminal kettle and water state, enter a static level or hidden pose immediately when finished is true. Hide bubbles and drops. Let the bed and fill retain the last values. Every path back into active motion requires finished false. A fresh machine starts from Entry.
2. **Paused** means the host has stopped accepting input. The controller writes pouring false and paused true, then pauses playback. Playback can freeze before another frame advances. In editor-only tests, while paused and unfinished, route water to Off, kettle to level, and transient effects to hidden or still poses. Hold wet and fill. On resume reevaluate current data. Never restore an old held gesture.
3. **Active** means finished false and paused false. **Held** adds pouring true. **Released** adds pouring false. **Wet** means water > 0. Use blooming true with wet for bubbles. Drawdown continues dripping while wet. Stage 7 does not forbid pouring. The engine permits off-window water and scores it. Do not infer held input from stage or grams.
4. **Zero water** hides drops and bubbles and sets dry grounds. A press at zero must still start the kettle and ribbon. At the 250 g cap a held pointer can still be true. Do not create a local auto-stop rule.

## Interruption settings

Disable Exit Time on press, release, dry, pause and finish edges. Set it to 100% only on the three normal end edges Return to Idle, Start to Flow and Stop to Off. Guard those edges with the corresponding live held or released condition. Enable Allow Exit During Transition for control-sensitive crossfades. Use 50 ms for reversing kettle motion, 33 ms for interrupting stream start or stop, 100 ms for ordinary bubble fade-out and zero for safety exits. Match the first and last owned channels on normal edges. Check the blend at very short intervals in the editor.

## Manual cases

| Snapshot or sequence | Expected |
| --- | --- |
| Fresh, zero water, blooming true | Dry, no bubbles, no drops |
| Press, release after 33 ms, press again after 50 ms | No stuck ribbon, no rotation snap to full tilt |
| Release in bloom with 20 g | Kettle returns, wet bed, continuing bubbles and drops |
| 10, 40, 55, 70, 85, 100 and 115 seconds | Stage matches the contract. Bubbles stop at 10. Rests do not dry the bed |
| 115 s, stage 7, drawdown true, pouring false | Wet bed, no stream, continuing drops |
| Pause while held, resume released | No catch-up and no renewed pour |
| Finished true with stale pouring true | Water hidden, kettle neutral, one completion entry |
| Reset to fresh values | No retained water, drops, bloom foam or completion flash |

The host creates a fresh instance on retry. Editor tests should also check the case where an instance is reused. The final snapshot is followed by immediate cleanup in Phase 3.
