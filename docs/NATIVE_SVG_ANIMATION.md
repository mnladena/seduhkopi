# Native SVG animation

The 480 by 300 [station](../public/assets/station.svg) retains its original composition. [Game styles](../src/styles/game.css) use CSS keyframes and reversible transitions. No WAAPI player or continuous JavaScript painting loop is needed.

| Behavior | Native implementation |
|---|---|
| Idle | Level kettle, fixed scenery and scale |
| Tilt | Rotate the whole kettle group to −6 degrees over 183 ms about local (4, 14), world (240.72, 52.52) |
| Return | Reverse from the current angle over up to 200 ms |
| Water start | Top-anchored 100 ms reveal from the spout to the bed |
| Water flow | 600 ms width pulse while held |
| Water stop | 83 ms opacity and width transition. Water accounting stops on release |
| Wet grounds | Darken the bed and show the amber edge over 300 ms |
| Bloom | 1.2 second bubble loop during the wet first stage |
| Dripping | 950 ms falling drop, warmer during drawdown |
| Steam | Two cup wisps travel four units over a 5.6 second round trip |
| Completion | 500 ms glint and sage outline |

Scale the server liquid about its bottom edge by clamp(water / 250, 0, 1). The 225 g goal fills 90% of the designed liquid layer. Pause cancels the pour and stops movement. Low or reduced motion retains immediate stream, liquid, wet bed and text feedback.

## Customer motion

[Counter.astro](../src/components/Counter.astro) reads the six original local portraits at build time. It wraps the shared pupils and highlights as one eye group, leaving eyewear fixed. It separates the smile and adds a speaking mouth and a straight mouth. The build fails if the shared face anchors change. Only the selected portrait mounts.

| Pose | Action |
|---|---|
| 0 | Idle breathing over 3.6 seconds |
| All animated poses | Brief blink on a 4.3 second loop |
| 1 | Enter from the left in 450 ms |
| 2 | Talk with alternating mouth opening while speaking |
| 3 | Wait with a small lateral weight shift |
| 4 | Happy bounce and wider smile |
| 5 | Neutral nod and straight mouth |
| 6 | Disappointed slump and downturned mouth |
| 7 | Exit to the right in 320 ms |

These are behavioral equivalents. The SVG mouth shapes, easing and liquid silhouette differ from the Rive rig. Compare [native pouring](screenshots/phase8a/native.mp4), [six customers](screenshots/phase8a/customers.mp4), [completion](screenshots/phase8a/complete.mp4) and [High](screenshots/phase8a/rive.mp4).
