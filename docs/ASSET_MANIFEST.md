# Local assets

Original Phase 1 and 2 SVG artwork lives in public/assets. Use /assets/ followed by the filename. All SVGs use scalable view boxes with local fills and strokes.

| File | Use |
| --- | --- |
| logo.svg | Header wordmark with brewing mark and system serif text |
| mark.svg | Standalone dripper and drop, also the favicon |
| bean.svg | Recipe label and counter decoration |
| coin.svg | Gold total |
| dripper.svg | Fluted ceramic V60 with grounds |
| kettle.svg | Sage gooseneck kettle with separate handle |
| server.svg | Glass server with separate coffee fill |
| cup.svg | Terracotta cup with painted band |
| scale.svg | Digital scale |
| back.svg, help.svg, close.svg | Navigation and guide controls |
| shop.svg | 480 × 320 Home illustration with tiled roof, striped awning, coffee counter and potted plants |
| station.svg | 480 × 300 fallback scene embedded at build time |

The station embeds geometry from the individual objects to avoid external references inside image elements. Keep both versions aligned during edits. Named groups include window, plant, cloth, scale, server, dripper, kettle and cup. The CSS stream sits above the image. Keep the spout and grounds aligned at half width.

Retain existing icon-192.png and icon-512.png for PWA installation. The original SVG set uses no external art or fonts. See [Rive contract](RIVE_SPEC.md) before exporting animation.

The shop uses internal SVG definitions for roof tiles, plants and stools. The existing wordmark and coin remain in the header. Phase 2 review images use the phase2- prefix under docs/screenshots and stay outside the production bundle.

Phase 3 reads the trusted local station.svg at build time so CSS can address the tilt and grounds layers. The station keeps the original standalone SVG file. Rotate the kettle around the spout. Darken wet grounds and use CSS for stream, rising steam and a falling drop. Disable motion on pause, hidden pages, reduced motion or low graphics. No new binary asset. Review images use the phase3- prefix.

## Phase 4A authoring sources

The [Rive kit](../assets-source/rive/brewing/README.md) lives outside public and dist. [Manifest](../assets-source/rive/brewing/asset-manifest.json) order is back to front. The dry [master](../assets-source/rive/brewing/brewing-station-master.svg) and [registration preview](../assets-source/rive/brewing/preview.svg) share the same 480 × 300 frame.

| Source group | Standalone SVGs |
| --- | --- |
| Scenery | background.svg, countertop.svg |
| Scale and server | digital-scale.svg, coffee-server.svg, coffee-liquid.svg, coffee-drops.svg |
| Cone and bed | v60-dripper.svg, coffee-filter.svg, dry-grounds.svg, wet-grounds.svg, blooming-bubbles.svg |
| Pouring | water-stream.svg, kettle-handle.svg, kettle-spout.svg, kettle-body.svg, kettle-lid.svg |
| Finishing details | steam.svg |

The source parts are editable derivatives of the local station. The web fallback remains the independent public/assets/station.svg. The Phase 4A kit introduced no runtime dependency.

## Phase 4C runtime assets

The [RML project](../assets-source/rive/brewing/authoring/scene.rml) produces [brewing.riv](../public/rive/brewing.riv), 31,631 bytes, SHA-256 eb97d0be150e6df92b472bb106a9ad580b0cb43fa849cb728fce7c6bd1a4d901. It retains the Phase 4B splash screen. The JS and WASM chunks come from the same locked canvas package. The SVG backup remains public/assets/station.svg. [Preview media](PERFORMANCE_BASELINE.md#verification-evidence) and authoring sources stay outside dist.

## Customer assets

- [Editable portraits and RML](../assets-source/rive/customer/) include ardi, nisa, budi, maya, raka and dimas. All are original 240 × 216 vector designs.
- [Static SVGs](../public/assets/customers/) use the corresponding ID as filename. [Window](../public/assets/window.svg) is separate scenery.
- [customer.riv](../public/rive/customer.riv) is a 39,075-byte local CLI export with the plan splash. SHA-256 8eecfdd3060f10c4ec1d8e9d39c464b7a5ae42f508c0b34d148f418356773712.
- [Browser recording](screenshots/phase5-cast.webm) and [CLI preview](screenshots/phase5-maya.png) stay outside dist. See [authoring commands](CUSTOMER_RIVE_SPEC.md).

## Coffee collection

[Six editable pack designs](../assets-source/beans/) map to public/assets/beans/{id}.svg by [catalog ID](COFFEE_CATALOG.md). The same public directory includes inventory.svg, market.svg, selected.svg, lock.svg, confirm.svg and low.svg. These local vectors use the existing core cache. Receipt and unlock feedback use CSS respecting simple mode and system motion reduction. No new Rive artboards or runtime variants.
