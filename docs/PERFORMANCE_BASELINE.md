# Phase 4C browser baseline

Windows, local static Astro build, Node 22.13.0, @rive-app/canvas 2.59.0, headless Chrome with an isolated profile. HTTP server on loopback with gzip and Cache-Control no-store. Byte counts exclude HTTP headers, transport overhead and disk metadata. The worker maintains its own Cache Storage. No external Rive requests were needed.

| Resource | Raw bytes | Gzip bytes |
| --- | ---: | ---: |
| Entry JS | 84,985 | 31,090 |
| CSS | 9,261 | 2,864 |
| HTML | 16,471 | 4,979 |
| Lazy Rive JS | 401,097 | 101,645 |
| WASM URL module | 59 | 79 |
| Local WASM | 2,409,682 | 1,014,917 |
| brewing.riv | 31,631 | 11,335 |

The initial page fetched 42,938 compressed body bytes before worker installation. The total first visit reached 92,172 bytes including the worker and its install requests. The test server forced a second fetch of some shared resources. Zero Rive bytes on Home, Low or OS reduced motion. The first animated brew added 1,127,976 compressed bytes. Cache Storage response bodies totaled 130,520 bytes for 20 core entries and 2,972,989 bytes for 24 warmed entries. Static dist totaled 2,975,273 bytes versus 2,972,701 in Phase 4B.

## Timing and resource use

- One cold run took 491.6 ms from Start to the first animation frame with a visible canvas. This includes network, imports and initialization. It does not measure time to the end of a splash.
- Chrome requestAnimationFrame intervals during active brewing over 120 samples measured 16.7 ms median, 17.0 ms p95 and 17.3 ms maximum. No interval exceeded 33.34 ms. The frame budgets are 16.67 ms for 60 FPS and 33.33 ms for 30 FPS. Browser callback cadence cannot establish rendered device FPS.
- Twelve enter/abandon cycles showed one canvas during brewing and none at Home. Chrome DevTools Runtime.getHeapUsage after requested GC measured 3,559,936, 3,763,044 and 3,948,840 bytes of used JS heap after cycles 2, 6 and 12. DOM counters showed 19 listeners at all three points and 1,061 nodes at the last two. Heap rose 388,904 bytes. This short sample cannot rule out leaks or quantify native GPU memory.
- Mobile widths 320, 360, 390 and 412, tablet 768 and desktop 1440 passed layout checks. Active backing sizes included 170 × 106, 388 × 242 and 440 × 275 at DPR 1.

## Verification evidence

[Flow](screenshots/phase4c-flow.png) · [Finish](screenshots/phase4c-finish.png) · [Low](screenshots/phase4c-low.png) · [Recorded canvas](screenshots/phase4c-pour.webm) · [CLI pose](screenshots/phase4c-cli.png)

The runtime preserved the Phase 4A composition and Phase 4B spout alignment. Real canvas samples showed idle, tilt and return, stream growth, flow and stop, wet bed, bubbles, drops, steam and the final glint. Samples at x=243 and y=210, 220, 230 showed empty, bottom-only and full liquid for 0, 125 and 250 g. The completion screenshot shows the near-target fill.

Injected HTTP 404, corrupt export bytes and partial WASM fell back to SVG. A browser test substituted an incompatible view model at the runtime getter boundary. It did not alter the binary. After a simulated worker version change, the replacement cache activated, the previous cache disappeared and the existing 37 gold remained. Physical Android, thermal, battery and TalkBack tests remain open.

## Phase 5 customer build

Node gzip measurements of production output in bytes.

| Resource | Phase 4C | Phase 5 |
| --- | ---: | ---: |
| Entry JavaScript gzip | 31,090 | 33,921 |
| CSS gzip | 2,864 | 3,152 |
| HTML gzip | 4,979 | 5,948 |
| Customer dialogue gzip | 0 | 1,337 |
| Customer Rive raw | 0 | 39,075 |
| Customer Rive gzip | 0 | 11,357 |
| Station Rive raw | 31,631 | 31,631 |
| Full dist raw | 2,975,273 | 3,050,181 |

Entry grew 2,831 compressed bytes. Six SVG fallbacks total 16,574 raw bytes. The offline core includes these portraits, window and dialogue, totaling 166,007 raw bytes across the entire core. Cold Auto counter playback requested the character file, the shared JS and URL chunks and one local WASM variant. No Rive files were requested on Home or in Low mode. The customer export is under 150 KB. Browser checks cannot establish physical Android frame rate, thermal or battery behavior.

## Phase 6 production build

Node gzipSync on each emitted file, bytes. Full uncompressed dist grew from 3,050,181 to 3,078,817 bytes.

| File | Phase 5 gzip | Phase 6 gzip | Growth |
|---|---:|---:|---:|
| Entry JS | 33,921 | 38,810 | 4,889 |
| CSS | 3,152 | 3,484 | 332 |
| HTML | 5,948 | 7,409 | 1,461 |

Entry includes recovery, validation and bilingual catalog data needed offline. Dialogue remains split at 1,337 gzip bytes. The lazy Rive JS is 101,645 gzip bytes. Brewing and customer exports remain 31,631 and 39,075 raw bytes. No extra renderer, runtime dependency or WASM variant. These sizes do not predict device performance.

## Phase 7 acceptance build

Measured with Node gzipSync per emitted file. Full dist was 3,107,928 bytes, up 29,111 from Phase 6.

| Resource | Phase 6 bytes | Phase 7 bytes | Change |
|---|---:|---:|---:|
| Entry JS gzip | 38,810 | 42,281 | +3,471 |
| CSS gzip | 3,484 | 3,909 | +425 |
| HTML gzip | 7,409 | 8,391 | +982 |
| Brewing Rive raw | 31,631 | 31,631 | 0 |
| Customer Rive raw | 39,075 | 39,075 | 0 |

The 16 public shop SVGs total 13,590 raw bytes and 5,188 gzip bytes. Editable copies live under assets-source/shop. Separate gzip sizes are 1,337 bytes for dialogue, 101,645 for Rive JS, 79 for its URL module and 1,014,917 for WASM. The worker precaches dialogue. It fetches Rive resources on demand.

Fresh headless Chrome profile, localhost root, gzip server with no-store HTTP responses. Navigation and resource timing recorded 11 Home responses with 57,490 encoded body bytes and 60,790 transfer bytes including Chrome's header estimate. The server recorded 68 responses totaling 137,625 gzip body bytes through worker installation, including repeat requests. Management added no server requests. Neither screen requested Rive JS, WASM or .riv files.

Cache Storage held 56 responses totaling 223,020 decoded body bytes before opening the counter. After the customer and brewing renderers loaded it held 61 responses totaling 3,104,564 bytes. These counts exclude browser metadata and IndexedDB.

## Phase 8A production build

Node gzipSync per emitted file, bytes. Full dist was 3,131,235 bytes. Review screenshots and videos stay outside dist.

| Resource | Phase 7 gzip | Phase 8A gzip |
|---|---:|---:|
| Entry JS | 42,281 | 42,783 |
| CSS | 3,909 | 4,726 |
| HTML | 8,391 | 10,830 |
| Dialogue | 1,337 | 1,337 |
| Optional Rive JS and URL module | 101,724 | 101,724 |
| Optional WASM | 1,014,917 | 1,014,917 |

The station SVG is 5,854 raw bytes and 1,906 compressed on its own. It and the six customer portraits are included in HTML. No additional animation library ships. Brewing and customer exports remain 31,631 and 39,075 bytes raw, 11,335 and 11,357 gzip. Auto transferred zero optional animation bytes. Loading both Rive players adds 1,139,333 gzip body bytes including WASM.

Fresh Chrome Home used 61,248 encoded body bytes and 64,548 reported transfer bytes, up 3,758 bytes from Phase 7. Through worker installation the local server recorded 61 responses and 139,217 gzip body bytes including repeat requests. Core Cache Storage held 49 decoded responses totaling 224,096 bytes. After both Rive players loaded it held 54 totaling 3,105,640 bytes. These figures exclude IndexedDB and browser metadata. See [timing, heap and limitations](ANIMATION_RENDERER_COMPARISON.md).

## Phase 8B production build

Node 22 gzipSync per emitted file. Fresh headless Chrome 159, 390 by 844 CSS pixels, DPR 1, production root, local gzip server, HTTP no-store. Browser transfer includes Chrome's header estimate. Cache counts are decoded response bodies, excluding browser metadata and IndexedDB.

| Measurement, bytes | Phase 8A | Phase 8B | Change |
|---|---:|---:|---:|
| Entry JS gzip | 42,783 | 44,566 | +1,783 |
| CSS gzip | 4,726 | 4,869 | +143 |
| HTML gzip | 10,830 | 11,222 | +392 |
| Initial Home transfer | 64,548 | 66,897 | +2,349 |
| Core cache, 49 responses | 224,096 | 231,165 | +7,069 |
| Warm cache, 54 responses | 3,105,640 | 3,112,709 | +7,069 |
| Full dist | 3,131,235 | 3,143,833 | +12,598 |

Home encoded bodies totaled 63,597 bytes. Through worker installation the server saw 61 responses totaling 146,909 gzip body bytes, including repeated requests. Worker JS was 4,232 gzip bytes. The warm measurement used the unmodified release after switching back from the test release. Auto and Low made zero Rive requests in Chrome network instrumentation.

A size-only experiment replacing five duplicate inline eye groups with references saved 13 gzip bytes. A real shared symbol would need an always-mounted definition outside conditional portraits. Keeping the six templates avoids new dependencies between portrait lifetimes. Deferring face markup or the station would put a resource load on first interaction. Existing screen templates already mount conditionally. Dialogue stays deferred at 1,337 gzip bytes and is available offline. The build meets the 47,281 byte entry, 75,000 byte Home and 300,000 byte core limits. No new library was needed.
