# Seduh Kopi tasks

## Phase 0 ? Foundation

- [x] Read starter instructions, inspect the project and align public branding.
- [x] Verify installed dependencies with npm ls --all and validate the lockfile with npm ci --dry-run --offline --ignore-scripts --no-audit.
- [x] Run npm run check (0 errors, warnings or hints), npm test (5 passed) and npm run build (1 static page).
- [x] Verify local WASM output and SVG-only precache on Windows.
- [x] Test headless Chrome at 320?568 and 390?844 with no horizontal overflow. The smaller viewport allows vertical scrolling.
- [x] Verify offline reload, SVG, touch cancellation, Space, tab pause/resume and replay. Offline brew reached 224 g at 165 s, quality 92/100. IndexedDB retained 18 gold after reload.
- [x] Document brand, roadmap and low-end Android review.

## Remaining validation

- [ ] Retest forced browser freeze and resume. Chrome stayed hidden under forced lifecycle emulation. Switching tabs passed.
- [ ] Generate Android shell after confirming the proposed ID. Verify WebView lifecycle, back button, safe areas, offline launch and storage on hardware.
- [ ] Profile release frame times, RAM, battery and package size on low-end Android.
- [ ] Validate a real Rive export, bindings and invalid-file handling when available.

## Awaiting approval

- [ ] Agree Phase 1 scope before starting. Keep customer systems, inventory, upgrades and Play Console preparation in the later backlog.
