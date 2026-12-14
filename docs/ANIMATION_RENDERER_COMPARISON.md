# Phase 8A animation renderer comparison

## Finding

The old controller started Session timing before mounting the player. Rive onLoad validated its view model and immediately exposed the canvas. A loaded player could still be drawing the introduction. The [cold capture](screenshots/phase8a/before-cold.png) shows 0:02 during the logo. The [offline capture](screenshots/phase8a/before-offline.png) shows 0:01. [Rive pricing](https://rive.app/pricing) documents the splash on free exports. The installed canvas declarations and [web parameters](https://rive.app/docs/runtimes/web/rive-parameters) provide no splash-complete event used by this integration.

Fetch and WASM startup affect when the introduction begins. Cache hits still reproduce it. No stale callback, service worker corruption or customer overlap was required. The original effect also occurred in Practice. The existing exports, runtime and licensing behavior remain intact.

Auto now uses native SVG. High plays its [visible setup intro](screenshots/phase8a/high-preview.png) before the timer. Starting early selects [SVG](screenshots/phase8a/high-early.png) for the entire brew. A prepared [High scene](screenshots/phase8a/rive-setup.png) can continue into [pouring](screenshots/phase8a/rive-pour.png). The counter can still show its introduction in High. See [ownership and limitations](RENDERER_ARCHITECTURE.md).

## Browser measurements

Headless desktop Chrome, 390 by 844 CSS pixels at DPR 1. Serve dist at the origin root through a local gzip server with no-store responses. Start with a fresh profile and wait for service worker control. Click Practice, then Start. Sample animation frames for about 3.5 seconds including a screenshot. Each row is one observation per build. Values vary with scheduling. First visual means first sampled nonzero station after Start. Setup already showed SVG. Input means the first sampled enabled pour control. Both appeared in the same sampled frame in these runs. These measurements cannot identify physical display scanout or input latency.

| Condition | Old visual and input ms | Old Rive canvas ms | Auto visual and input ms | Old first clock change ms | Auto first clock change ms | Old / Auto task ms |
|---|---:|---:|---:|---:|---:|---:|
| First entry | 59 | 492 | 10 | 108 | 126 | 456 / 251 |
| Repeat entry | 3 | 63 | 3 | 113 | 124 | 274 / 207 |
| Throttled network, warm worker | 4 | 98 | 5 | 114 | 116 | 281 / 184 |
| Offline | 3 | 69 | 2 | 119 | 115 | 261 / 163 |
| Offline, 4× CPU throttle | 31 | 179 | 14 | 179 | 140 | 1,557 / 731 |

The old canvas column measures exposure including splash, not completed animation startup. Native uses no asynchronous asset initialization. The warm network run used 500 ms latency and 65,000 bytes/s. An additional High test used an uncached optional request with 550 ms latency and 50,000 bytes/s. Starting promptly used SVG at 17 ms and the first clock change occurred at 133 ms. [Slow High capture](screenshots/phase8a/slow-start.png).

Frame intervals rounded to milliseconds had median 17 across all rows. P95 was 17 except for old throttled CPU at 18. TaskDuration deltas are browser main-thread time proxies. They include screenshot overhead and cannot measure GPU cost, energy or process-wide CPU use. First-entry JS heap samples were 4,881,100 bytes before and 2,579,092 in Auto. WASM memory is separate.

## Repeated transitions

Each cycle opened Practice, started, navigated back, confirmed abandonment and returned home. Forced JS garbage collection before sampling. The High stress test deliberately started during the loaded preview to test early cleanup. It ran before the final readiness and cache refinements. It did not run 50 full-length Rive brews.

| Cycle | Auto heap bytes | High early-start heap bytes |
|---|---:|---:|
| 1 | 1,850,540 | 3,636,524 |
| 10 | 1,980,996 | 4,083,932 |
| 25 | 2,007,632 | 4,162,928 |
| 50 | 2,025,208 | 4,245,648 |

Listeners remained at 26 in Auto and 27 in High at each sample. Zero active animations remained on Home. Both heaps rose during the run. Longer device profiling is required to assess retention.

## Visual and functional review

[Native](screenshots/phase8a/pour.png) and [Rive](screenshots/phase8a/rive-pour.png) both align the stream beneath the spout. Native uses a fixed stream and a slight width pulse. The kettle rotates as one group, the drip sits above the [liquid](screenshots/phase8a/fill.png), and the [final glint](screenshots/phase8a/finish.png) leaves the result legible. The customer layers preserve glasses and clothing. Compare [talking](screenshots/phase8a/talk.png), [waiting](screenshots/phase8a/waiting.png), [happy](screenshots/phase8a/happy.png), [neutral](screenshots/phase8a/neutral.png) and [disappointed](screenshots/phase8a/disappointed.png). Completion and reaction checks seeded saved cup snapshots, then ran the normal recovery and service handlers.

The browser harness recorded timestamped Chrome screencast frames during implementation. H.264 videos are encoded at 25 fps. Use the frame samples above for timing. [Videos and motion mapping](NATIVE_SVG_ANIMATION.md). Tested at 320, 390, 768 and 1280 px. [Small counter](screenshots/phase8a/guest320.png) · [Small brewing](screenshots/phase8a/brew320.png) · [Tablet](screenshots/phase8a/brew768.png) · [Desktop](screenshots/phase8a/guest1280.png).

Auto worked after disabling networking and reloading with no Rive requests. Keyboard holds, nine rapid presses, emulated touch cancellation, pause, navigation, offline recovery and system reduced motion passed. Chrome thaw alone left the test document hidden. Switching tabs restored visibility and reduced motion selected static mode. Low and player reduced motion both had zero animations. The offline recovery test retained exactly 5.544 seconds and 5.773950000015087 g. See [transfer and cache results](PERFORMANCE_BASELINE.md).

## Decision

Keep native SVG as default and retain High for comparison. Review the remaining counter intro, palette-dependent preview check, memory trend and physical Android results before deciding whether the optional runtime earns its cost. No Android device, TalkBack, native process death or battery measurement was available.
