# Seduh Kopi · BrewingStation

![Registration proof](preview.svg)

Start with [brewing-station-master.svg](brewing-station-master.svg) in a 480 × 300 artboard. The master shows the dry pose. The preview is a registration proof with a tilted kettle, visible stream, wet grounds, bubbles, drop and full liquid. It deliberately shows effects together so you can inspect their alignment. Do not import both.

The 17 other SVGs are visible, independent replacement layers. Each has the same full-frame viewBox and no external references. Preserve scale and align the full frame at (0,0). If the importer trims whitespace, use the anchor checks in [asset preparation](../../../docs/RIVE_ASSET_PREPARATION.md). A layer that starts transparent in the master can be recovered from its visible SVG.

[asset-manifest.json](asset-manifest.json) lists painting order, parent, pivot, visible bounds, initial opacity and the eight VM fields. Bounds are a raster registration check, not transform coordinates. Edit the corresponding standalone layer and master together. Keep the application's SVG independent.

1. Follow the [manual editor guide](../../../docs/RIVE_EDITOR_GUIDE.md).
2. Build the [timelines](../../../docs/RIVE_ANIMATION_SPEC.md) and [concurrent layers](../../../docs/RIVE_STATE_MACHINE.md).
3. Check the [runtime contract](../../../docs/RIVE_SPEC.md) before handing off a genuine export.

This directory is authoring material only. The kit contains no runtime binary or editable Rive project.
