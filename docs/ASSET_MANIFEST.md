# Local assets

Original Phase 1 SVG artwork lives in public/assets. Use /assets/ followed by the filename. All SVGs use scalable view boxes with local fills and strokes.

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
| station.svg | 480 × 300 self-contained fallback scene |

The station embeds geometry from the individual objects to avoid external references inside image elements. Keep both versions aligned during edits. Named groups include window, plant, cloth, scale, server, dripper, kettle and cup. The CSS stream sits above the image. Keep the spout and grounds aligned at half width.

Retain existing icon-192.png and icon-512.png for PWA installation. No external art, font files or Rive binary added. See [Rive contract](RIVE_SPEC.md) before exporting animation.
