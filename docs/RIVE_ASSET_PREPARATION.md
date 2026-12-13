# Brewing station asset preparation

## Registration

The [existing station](../public/assets/station.svg) and [Phase 3 pour](screenshots/phase3-pour.png) define the composition. Use the [kit](../assets-source/rive/brewing/README.md) on a fixed 480 × 300 artboard, aspect 8:5, top-left origin, positive X right and Y down. One SVG unit is one design unit. Do not resize individual objects to the board.

Use uniform Contain, centered on both axes. At viewport W × H, scale by min(W/480,H/300) and split the remaining space equally. For a width-driven station use height 0.625 × W. Keep active art inside x=12–468, y=12–288. This is an authoring guide for the rounded corners, separate from device safe-area insets. Only scenery bleeds. Keep the cream clock, progress and buttons in Alpine outside the artboard.

## Source audit

- Reuse the terrace sunrise, timber rails, pot, linen, scale, ceramic dripper, server, enamel kettle, cup and beans. Their original geometry is embedded in station.svg. The separate [kettle](../public/assets/kettle.svg), [dripper](../public/assets/dripper.svg), [server](../public/assets/server.svg), [scale](../public/assets/scale.svg), [cup](../public/assets/cup.svg) and [bean](../public/assets/bean.svg) have local frames. The assembled station is authoritative.
- The web kettle's silhouette combines body and neck. Separate these at the socket with a small overlap and keep the handle behind the enamel. The original transform translates (236,36) and scales by 1.18. Its CSS tilt around local (4,14) gives the shared world pivot (240.72,52.52). The outlet stays fixed through −6°. Rotate only the parent.
- Original translations are (179,239) for the scale, (193,174) for the server and (190,119) for the cone. The cup translates (103,202) at 0.94×. Plant leaves use nested rotations. Bean copies use scales 0.64, 0.49 and 0.5 with 39° ellipses. Coordinates and scaled strokes are baked into the parts, except for these center rotations. Preview adds one parent rotation.
- The old fill is always visible. The master starts empty and uses the original liquid silhouette as the full pose. The paper, dark wet bed, six small bubbles, stream and drop are independent vectors. The dry and wet beds register exactly. Separate the steam from the decorative glints, formerly a shared path. The original CSS-only stream and drop cannot travel with SVG import.
- Explicit fills, strokes and unique IDs replace CSS selectors and inherited root styling. Keep the few round strokes as strokes. No text, fonts, bitmaps, symbols, linked resources, filters, masks, scripts or procedural effects are needed. Composite paths such as rails and fluting can stay together. Only split paths where animation requires separate control. Inspect stroke widths, caps, open paths, group names, invisible shapes and the bean rotations after conversion. See [Rive SVG import limitations](https://rive.app/docs/editor/assets/svg).
- These are static SVG sources. Rive import may change names, bounds and grouping. The design was checked as SVG. Import fidelity requires a manual comparison in the editor.

## Stack and pivots

Read back to front. Reference coordinates are absolute in the design pose. The [manifest](../assets-source/rive/brewing/asset-manifest.json) includes each part's file, bounds, parent, pivot and idle opacity. Set each origin without moving the artwork.

| Order | Object | Pivot or registration point | Placement and ownership |
| --- | --- | --- | --- |
| 1 | Background | 240,95 | Full sky, sun at 167,65, sill at y=184 |
| 2 | Countertop | 240,245 | Worktop starts at y=191. Plant, linen, contact shadow, cup and beans are static |
| 3 | DigitalScale | 239,249 | Base under server, top near y=241 |
| 4 | CoffeeServer | 239,241 | Glass, handle, collar and reflection |
| 5 | CoffeeLiquid | 239,239 | Fill, meniscus and lower glint. Reveal via FillWindow |
| 6 | CoffeeDrops | 240,193 | Small drop inside the exposed neck, behind cone |
| 7 | V60Dripper | 239,173 | Foot meets glass. Rim center 239,127 |
| 8 | CoffeeFilter | 239,128 | Paper edge above ceramic rim |
| 9–10 | DryGrounds, WetGrounds | 239,129 | Dry below wet. Wet starts hidden |
| 11 | BloomingBubbles | 239,129 | Confined to bed |
| 12 | WaterStream | 240.72,52.52 | World-space vertical ribbon to y=128, behind spout |
| 13–16 | Kettle | 240.72,52.52 | KettleHandle, KettleSpout, KettleBody, KettleLid in that order |
| 17 | Steam | 134,191 | Wisps over cup. Glints are a separate stationary sibling inside Steam |

The Kettle group is the only shared moving parent in the master. The other parts are direct children of BrewingStation. If import creates an extra group also called BrewingStation, keep it at identity or ungroup it. Preserve the artboard name.

## Clip and alignment checks

Use one editor-native rectangular clip for CoffeeLiquid. Its full rectangle spans (201,204) to (277,240), pivot (239,240). Scale the rectangle vertically from its bottom edge. Draw the coffee silhouette at full size behind it. Hide the source rectangle itself. The silhouette already follows the glass. Do not clip the handle, collar or server. The body handles its own overlap. The filter, grounds, bubbles and short drop need no masks. Enable artboard clipping for decorative bleed if required. See [clipping](https://rive.app/docs/editor/manipulating-shapes/clipping).

Check the dry master and the [all-effects preview](../assets-source/rive/brewing/preview.svg) at 100% and at 240 × 150. The handle should clear the right edge. The stream must touch both the spout and the center of the bed. Confirm no seam at the spout joint, no liquid outside the glass and no doubled outlines. The preview is a registration aid, not a playable combination of VM values.
