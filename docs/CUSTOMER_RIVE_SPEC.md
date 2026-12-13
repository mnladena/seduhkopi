# CustomerCharacter

The [authoring project](../assets-source/rive/customer/authoring/scene.rml) contains one 240 × 216 artboard CustomerCharacter with CustomerController and the exported CustomerVM Default instance. The existing local canvas runtime auto-binds two one-way Number fields. Both default to zero.

| Property | Valid integer values |
| --- | --- |
| customer | 0 Ardi, 1 Nisa, 2 Pak Budi, 3 Maya, 4 Raka, 5 Dimas |
| pose | 0 Idle, 1 Enter, 2 Talking, 3 Waiting, 4 Happy, 5 Neutral, 6 Disappointed, 7 Exit |

The Portrait layer owns six mutually exclusive opacities. Eyes loops Blink independently, scaling around y=99. Expression controls the parent Actor and mouth shapes. No transition writes gameplay state. At 60 frames per second, Idle loops over 160 frames, Blink over 235, Talking over 26 and Waiting over 116. Enter takes 18 frames, Happy 33, Neutral 29, Disappointed 32 and Exit 16. The controller switches immediately on numeric equality. Talking settles into Idle after 4.6 seconds. Waiting covers the prepared cup and pending save. Happy bobs, Neutral nods, Disappointed lowers the head and changes the mouth. Exit fades downwards.

The game reuses one portrait player across consecutive guests, releases it before setup, and releases the station before returning to the counter. A modal or hidden page pauses the player. Low or reduced motion uses the matching SVG. Both renderers use the same contract checks, local WASM, abort handling, resize logic and observer cleanup. The account's splash screen can temporarily cover the first pose on each fresh player.

## Reproduction in Git Bash

The six SVG portraits were composed into named groups, converted with official CLI 1.14.1 via `rive svg cast.svg --out=cast.rml`, then rigged in the editable RML. The intermediate conversion is unnecessary for rebuilding. Edit the committed scene and run the following from the root.

```bash
npm run customer:check
npm run customer:preview
rive assets-source/rive/customer/authoring --data=customer=5 --data=pose=6 --advance=24 --screenshot=customer-preview.png
```

The check runs --verify and inspect. Preview renders Maya in Happy. For approved asset changes only, use an authenticated session and `npm run customer:build`. This runs `rive assets-source/rive/customer/authoring --publish=local --output-dir=../../../../public/rive`. The local export is [customer.riv](../public/rive/customer.riv). No web publication is involved. Run npm run build afterward to refresh the integrity manifest. Ordinary game builds need no Rive login.
