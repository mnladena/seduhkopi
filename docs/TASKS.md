# Seduh Kopi tasks

## Phase 0 — Foundation

- [x] Read starter instructions, inspect the project and align public branding.
- [x] Verify installed dependencies with npm ls --all and validate the lockfile with npm ci --dry-run --offline --ignore-scripts --no-audit.
- [x] Run npm run check (0 errors, warnings or hints), npm test (5 passed) and npm run build (1 static page).
- [x] Verify local WASM output and SVG-only precache on Windows.
- [x] Test headless Chrome at 320×568 and 390×844 with no horizontal overflow. The smaller viewport allows vertical scrolling.
- [x] Verify offline reload, SVG, touch cancellation, Space, tab pause/resume and replay. Offline brew reached 224 g at 165 s, quality 92/100. IndexedDB retained 18 gold after reload.
- [x] Document brand, roadmap and low-end Android review.

## Remaining validation

- [ ] Retest forced browser freeze and resume. Chrome stayed hidden under forced lifecycle emulation. Switching tabs passed.
- [ ] Generate Android shell after confirming the proposed ID. Verify WebView lifecycle, back button, safe areas, offline launch and storage on hardware.
- [ ] Profile release frame times, RAM, battery and package size on low-end Android.
- [ ] Validate a real Rive export, bindings and invalid-file handling when available.

## Phase 1 — Design system

- [x] Introduce twelve Astro components, semantic tokens and local SVG artwork.
- [x] Check 23 files with no diagnostics, pass all five Vitest tests and build one static page.
- [x] Record bundle comparison in TECH_SPEC.md and capture screenshots under screenshots/.
- [x] Verify setup at 320×568, 360×640, 390×844, 412×915, 768×1024 and 1440×900 in Chrome. All visible setup controls met 44 px and no horizontal overflow occurred.
- [x] At 390×844 check guide, reduced motion, offline SVG reload, touch cancellation, Space, focus transfer and tab pause/resume. Finish offline at 225.1 g in 165 s, quality 93/100. Replay and verify 19 gold after reload.
- [ ] Review Phase 1 before approving Phase 2. Physical Android checks remain open.
