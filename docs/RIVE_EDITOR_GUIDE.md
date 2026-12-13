# Build brewing.riv by hand

Every step in this guide requires a human in Rive Editor. Phase 4A provides artwork and instructions. It does not create an editor project or an exported binary. Keep candidate exports outside public until reviewed.

## 1. Set up the file

1. Open [Rive Editor](https://rive.app/) and create a new file. Choose a custom 480 × 300 artboard. In Design mode name it **BrewingStation**. Keep dimensions fixed. See [artboards](https://rive.app/docs/editor/fundamentals/artboards).
2. Open [the source kit](../assets-source/rive/brewing/README.md) on disk. Drag **brewing-station-master.svg** into the editor or import through the Assets panel. Rive converts SVG content to editable native vectors. Follow [importing assets](https://rive.app/docs/editor/fundamentals/assets-overview) and [SVG support](https://rive.app/docs/editor/assets/svg).
3. Place the master over the board at original size. Use the sky rectangle corners to align the design, since the plant extends left of the frame. Match the sun at (167,65), server center near x=239 and scale top near y=241. Enable artboard clipping for the bleed if needed.
4. Expand the Hierarchy and check every layer against the [registration table](RIVE_ASSET_PREPARATION.md). Later SVG elements paint in front. Confirm visually that the handle passes behind the kettle and the cone sits over the server.
5. If import lost an invisible effect, bring in only that part from the matching SVG. Restore its manifest opacity after placement. Never fit an individual drop or lid to the whole artboard. If whitespace disappeared, match a named landmark on the master at original scale. Do not import preview.svg into the production artboard.

## 2. Place origins and build the fill

1. In Design mode select Kettle, the group containing all four parts. Use **Freeze** (Y), move the origin to the spout outlet (240.72,52.52) and turn Freeze off. Test a −6° rotation. The outlet must stay fixed. Undo the test rotation. Follow [origin and Freeze](https://rive.app/docs/editor/fundamentals/origin).
2. Use the same board coordinates for WaterStream, but keep it outside Kettle. Position the grounds and bubble origins at (239,129), the drop at (240,193) and cup wisps at (134,191). Group Glints separately with origin (233.5,106). If your Inspector displays parent-relative coordinates, use guides and the artboard landmarks instead of entering absolute positions into nested transforms.
3. Temporarily show CoffeeLiquid at full opacity. Keep that group opaque after the clip is installed. Create a separate 76 × 36 rectangle named FillWindow whose upper-left is (201,204). No stroke. Set its origin to bottom center, (239,240), with Freeze. Keep it outside CoffeeLiquid.
4. Select CoffeeLiquid. Under **Clip** in the Inspector choose **+**, pick FillWindow, then hide the rectangle itself in the Hierarchy. Keep the clip active. At vertical scale 1 the coffee is visible. At 0 the server is empty. If the fill descends from above, correct the clip origin. See [clipping](https://rive.app/docs/editor/manipulating-shapes/clipping).

## 3. Create BrewingVM

1. Open the Data panel. Rename the artboard’s attached view model **BrewingVM**. If missing, use **+**, choose View Model and attach it to BrewingStation. Use the artboard model, not a global instance. See [view models and instances](https://rive.app/docs/editor/data-binding/view-models).
2. Add Number properties water, seconds and stage. Add Boolean properties pouring, finished, blooming, drawdown and paused. Copy capitalization and initial values from the [binding table](RIVE_SPEC.md). Leave the default instance eligible for export. Check the artboard has the right instance selected. The game uses [automatic binding](https://rive.app/docs/runtimes/web/data-binding).
3. Select FillWindow and right-click its vertical scale field. Choose **Data Bind**, select water, and use the source-to-target direction. Add a **Range Map** converter with linear input 0–250 and output 0–1 in scale factors, clamped at both ends. If the field uses percent units, match its full-scale value. Test water at 0, 125, 225 and 250 for empty, half, 90% and full. See [binding data](https://rive.app/docs/editor/data-binding/binding-data) and [converters](https://rive.app/docs/editor/data-binding/converters).
4. Turn on data binding preview or play the machine to see bound values. Use pouring, finished, blooming and paused in transitions. Keep seconds, stage and drawdown available for contract inspection. No independent animation clock should try to derive them. Use a test instance for experiments or restore defaults before export.

## 4. Key the motion

1. Switch to Animate mode. Select BrewingStation. Click **+** by the timeline tabs and choose Timeline. Name the first Idle. Set the work area and duration using the [motion sheet](RIVE_ANIMATION_SPEC.md). Keep key snapping at 60 fps. Use [timeline controls](https://rive.app/docs/editor/animate-mode/timeline).
2. For Kettle_Tilt, add a timeline, select Kettle and place the playhead at frame 0. Key rotation at 0° using the Inspector key control. At frame 6 key −4.8°. At frame 11 key −6°. Set the outgoing easing on the first two keys. Play once. Inspect the spout at the start, midpoint and end. See [setting keys](https://rive.app/docs/editor/animate-mode/keys).
3. Repeat for Kettle_Return, Water_Start, Water_Flow, Water_Stop, Grounds_Wet, Blooming, Coffee_Drip, Steam and Brew_Complete. Match the listed durations, channels and loop modes. Set the stream to full design opacity at its visible keys. If an effect remains invisible, inspect its ancestor opacity.
4. Add simple held helper poses for Off, Dry, hidden bubbles, hidden drop, quiet glints and still wisps. Each should key only the properties owned by its layer. Leave FillWindow bound. Scrub every loop seam before wiring the graph.

## 5. Connect BrewingController

1. In Animations select the existing state machine and rename it **BrewingController**. If absent, choose **+** and State Machine. Make it the artboard default. The app also selects this exact name.
2. In its Layers tab rename the first layer Kettle. Add Water, Bed, Bloom, Drips, Vapour and Finish with **+**. Liquid is already bound. Each layer runs concurrently. Follow [state machine layers](https://rive.app/docs/editor/state-machine/state-machine).
3. Work on one layer at a time. Drag the assigned timelines from Animations onto the graph. Connect Entry to the initial state. Connect each source state to its destination as specified in the [graph table](RIVE_STATE_MACHINE.md). See [adding states](https://rive.app/docs/editor/state-machine/states).
4. For example, connect Idle to Kettle_Tilt. Select the transition and add conditions for pouring true, paused false and finished false. Connect Tilt to Return when released and active. Add the press reversal and completion or pause routes. Disable Exit Time for input changes. Use 100% only for normal end-of-clip edges. Configure transition duration and Allow Exit During Transition as specified. See [transitions](https://rive.app/docs/editor/state-machine/transitions).
5. Repeat for the other layers. Test each in isolation and together. Inspect the graph during playback for repeated transitions or simultaneous keys fighting over one field.

## 6. Test manually

Play the state machine. Set the default test values, then clear paused. Modify the view model values directly. Stage, time, flags and grams must be set together in this test because the game is not running in the editor.

| Test | Values to set | Pass condition |
| --- | --- | --- |
| Start | seconds 0, stage 0, water 0, blooming true, other flags false | Level kettle, dry bed, empty server |
| Hold | pouring true, seconds 5, water 22.5 | Tip stays fixed, ribbon touches grounds, wet bed and foam appear |
| Release | pouring false, water 45, seconds 10, stage 1, blooming false | Ribbon disappears, kettle returns, foam stops, grounds stay wet |
| Rapid input | Toggle pouring several times before tilt finishes | No full-length flash or stuck pour |
| Later pours | Test active stages 2, 4 and 6, release at 105, 165 and 225 g | Fill follows measured grams and never jumps on rest |
| Drawdown | stage 7, seconds 115, drawdown true, pouring false | Drips continue without a water stream |
| Pause | paused true, pouring false. Then clear paused | Transients suppressed in preview. Verify actual playback freeze later in the host |
| Finish | seconds 165, stage 8, drawdown false, finished true | No pour. One glint accent in editor. Test a stale true pouring value too |
| Retry | Restore starting data | No wet bed or stale fill |

## 7. Export and hand off

1. Restore the default instance values, including paused true, blooming true and all numbers zero. Confirm the artboard, machine, default instance and all property names. Keep a separate editable project backup.
2. Use **Publish → To .riv** or **Export → For Runtime** and download the runtime file. This is a local file export. Do not publish a public share link. The editable .rev backup is a different artifact. See [runtime export](https://rive.app/docs/editor/exporting/exporting-for-runtime).
3. Name the genuine export brewing.riv and keep it outside public for review. Record the editor version if available, file size, instance, tested poses and any unexpected splash or unsupported features.
4. Only after approval and export verification, the integration owner copies it to public/rive/brewing.riv and rebuilds. This path activates the existing presence check automatically. First address the [runtime readiness gaps](RIVE_SPEC.md) and compare with SVG on the target hardware.

Stop here for Phase 4A. No export was created or installed by this preparation work.
