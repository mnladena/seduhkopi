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
- [x] Phase 1 completed. Physical Android checks remain open.

## Phase 2 — Home and navigation

- [x] Build six screens, a local shop illustration, bilingual controls and persisted preferences. Preserve V60 formulas and the original IndexedDB store.
- [x] Run Astro checks, Vitest and the static build. See TECH_SPEC.md for the rebuilt baseline and Phase 2 sizes.
- [x] Verify Home at 320×568, 360×640, 390×844, 412×915, 768×1024 and 1440×900. Check book, settings and setup at 320 and 390 px. Store review captures in screenshots/phase2-*.png.
- [x] Check both languages, document language, offline reload, preferences, OS reduced motion, touch cancellation, Space, hidden-tab pause and resume in Chrome.
- [x] Verify browser Back, cancellation and confirmation of abandonment and reset, guide dismissal, keyboard focus, recipe retention and accessible control names in the Chrome accessibility tree.
- [x] Finish an offline brew, retry, abandon and reload. In a second run, seed 37 gold in the legacy store, finish with 224.2 g at 165 s, score 93/100 and receive 19 gold. Return Home and reload with 56 gold. Confirm reset to zero with language retained.
- [x] Phase 2 completed. Android Back, TalkBack and hardware performance remain unverified.

## Phase 3 — V60 gameplay polish

- [x] Audit interval sampling and advance time on input changes. Preserve scoring and reward formulas.
- [x] Add localized recipe help, live stage prompts, pause, guided replay, point deductions and records. Prepare the visual contract without a binary.
- [x] Run Astro checks on 36 files without diagnostics, pass 30 tests including the original 15 and build the static page.
- [x] Check the paused HUD at 320×568, 360×640, 390×844, 412×915, 768×1024 and 1440×900 in Chrome. Review screenshots with the phase3- prefix.
- [x] Verify keyboard, visible focus, accessibility names, rapid mouse clicks, touch cancellation, paused Back, hidden tab, reduced motion, low graphics, SVG, guide skip and replay.
- [x] Play offline in Indonesian with guidance, reaching 225.9 g, 98/100 and 20 gold. Verify a legacy 37 gold becomes 57. Complete an unguided English brew at 3.3 g and 0/100.
- [x] Abort the second IndexedDB write transaction in the test browser. Check retry visibility, reload recovery, repeated receipt, two entries, best 98, average 49, unchanged balance and confirmed reset.
- [x] Phase 3 completed. Physical Android, TalkBack and a real Rive export remain open.

## Phase 4A — Rive asset preparation

- [x] Audit Phase 3 screenshots, SVG hierarchy, coordinate transforms, eight data fields and installed canvas 2.59.0 types.
- [x] Prepare 17 self-contained parts, a dry master, a registration preview, source README and JSON manifest.
- [x] Parse all 19 SVGs and check their frames, unique IDs and external references. Independently reassemble both poses from the parts and match rendered pixels at 960 × 600.
- [x] Write [manual editor instructions](RIVE_EDITOR_GUIDE.md), [motion keys](RIVE_ANIMATION_SPEC.md), [state layers](RIVE_STATE_MACHINE.md), [asset audit](RIVE_ASSET_PREPARATION.md) and [binding contract](RIVE_SPEC.md).
- [x] Astro check passed on 36 files with zero diagnostics. All 30 tests passed. Build produced one static page. All 25 dist files matched the pre-change hashes.
- [x] Chrome offline SVG play reached 224.5 g and 98/100. Legacy 37 gold became 57 and one journal entry survived reload. Rapid touch cancellation, pause, tab visibility and browser Back passed. The offline cache contained no authoring files or Rive runtime payload.

## Phase 4B

- [x] Author BrewingStation in RML and export public/rive/brewing.riv with the official CLI. Verify the source and inspect the graph.
- [x] Fix hidden canvas sizing. Check offline Chrome pouring, touch cancellation, pause and backgrounding. See [pour screenshot](screenshots/phase4b-pour.png).
- [ ] Review splash screen, completion timing, Android performance and TalkBack before release.

## Phase 4C

- [x] Astro check passed on 38 files with zero diagnostics. All 42 tests passed including the original 30. Static build produced one page. CLI 1.14.1 verified and inspected the project without errors or warnings and rendered the 480 × 300 preview.
- [x] Validate the committed export and eight typed defaults. Reuse the original RML and 31,631-byte binary.
- [x] Handle canvas sizing, abortable mounting, session cleanup, SVG fallback and bounded completion.
- [x] Cache integrity-checked Rive assets only on demand. Verify partial WASM recovery, cold and warmed caches and a worker replacement.
- [x] Check offline Chrome gameplay in Indonesian with Rive (225.3 g, 98 points, 37 to 57 gold) and English with Low SVG (42.1 g, 8 points, 37 to 39 gold). Each isolated profile retained one journal record.
- [x] Verify keyboard, emulated touch cancel, Back, Retry, hidden tab, OS and saved motion settings, six viewport sizes and twelve entry/exit cycles. See [measurements](PERFORMANCE_BASELINE.md).
- [ ] Review plan splash screen and run physical low-end Android, TalkBack, battery and longer memory tests before release.

## Phase 5 customer system

- [x] Add six bilingual guests, deterministic V60 tickets, accept, skip, remake, serve, reactions and the Home journal. Keep the Practice scoring and payment rules.
- [x] Export the shared 39,075-byte customer animation with official CLI 1.14.1. Both projects passed verification, inspection and preview. The Phase 4 brewing export is unchanged.
- [x] Astro check passed on 42 files without diagnostics. Vitest passed all 59 tests, including the original 42. Production build created one static page.
- [x] Headless Chrome on Windows rendered all six guests. Tested 320, 360, 390, 412, 768 and 1440 px widths, skip, accept, Back, confirmed abandonment, pause, hidden tabs, keyboard input and emulated touch cancellation. Low and reduced motion selected SVG. HTTP 404 and corrupt customer assets fell back. A worker replacement retained encounters.
- [x] Offline guided Indonesian service gave Nisa 98 satisfaction at quality 97. Two clicks saved one receipt, one journal record and 19 gold. Subsequent offline Practice added only a journal record for a zero-score brew.
- [x] Repeated English animated service gave 63 and 15 satisfaction, two records and one shared runtime/WASM download. Offline Low service at 20 g and 82 °C produced 5 satisfaction. An injected transaction abort rolled back. Reload recovered it once. Another reload did not duplicate it. Confirmed reset cleared progress.
- [ ] Physical Android, TalkBack and sustained device performance remain unverified. Review the plan splash and playtest the six margins before expanding gameplay.

## Phase 6 — Economy and inventory

- [x] Implement six original pack designs, bilingual shelf, collection, selection, conditional relief, 40 movements and one recoverable shop ticket.
- [x] Run npm run check, npm test (76 passed, including all 59 earlier tests), npm run build, npm run economy:simulate and both customer:check and rive:check. Both CLI verifications had zero errors or warnings. Both binary digests match Phase 5.
- [x] Production localhost root, Chrome desktop with emulated devices. Seed Phase 5 keys with 140 gold, one journal record and five served. Reload twice offline. Buy Preanger for 45, resume a 19 g recipe and verify 81 g remains after interruption and abandonment. Check a fresh save, insufficient funds, locked cards, forced migration and purchase aborts, duplicate confirmation and conditional relief from zero. Switch worker cache version locally, reload offline and retain stock. Finish Low Practice offline without consuming the 15 g relief.
- [x] Cache Auto while online. Resume paused offline, exercise emulated touch cancellation and pours, reload before service, then double-click Serve. Observe one 96-point journal entry, one customer, 19 gold and 135 g. Start a second order, remake, abandon with Back and verify 105 g left.
- [x] Check keyboard Enter, Escape, focus return, Space press and release, Chrome freeze and thaw, reduced motion, offline resume and confirmed abandonment. Low and reduced paths used SVG. Check visible button, select and input dimensions and horizontal overflow on representative screens at 320, 390, 768 and 1280 px. [Picker](screenshots/phase6-picker.png) · [Tablet](screenshots/phase6-tablet.png) · [Desktop](screenshots/phase6-desktop.png).
- [ ] Physical Android, TalkBack, native process death and low-end device performance remain unverified. Browser checks used synthetic events and a local worker update. Review [balance risks](ECONOMY_BALANCING.md) before another milestone.

## Phase 7 — Shop management, ready for review

- [x] Four shop levels, six decorations and six equipment displays. [Mobile](screenshots/phase7-mobile.png) · [Furnished shop](screenshots/phase7-level4.png) · [Desktop](screenshots/phase7-desktop.png).
- [x] npm run check passed on 65 files with zero diagnostics. npm test passed 81 tests across eight files. npm run build generated one static page.
- [x] Chrome at the production origin root with the network disabled after worker activation. Migrated ten prior customers to ten XP. Double confirmation bought one monstera and one dripper for 180 gold total, leaving 2320. Reload retained both placements. Removing the plant retained ownership. Checked seeded levels, loaded images, control sizes and horizontal overflow across representative 320, 390, 768 and 1280 px views.
- [x] Chrome emulated touch cancellation stopped pouring with the Rive canvas visible. An active brew resumed after freeze and thaw. A manually paused brew stayed paused across freeze, thaw and offline reload with Low quality and reduced motion. SVG was visible with the canvas hidden at 3.8 g and 0:07.
- [ ] Physical Android lifecycle, TalkBack, native process death, low-end performance and player feedback remain unverified. Review before further milestones.

### Final acceptance audit

- [x] Fixed a reproducible stale checkpoint overwrite. Reject falling water totals, falling outside-window totals, changes to recorded targets and conflicting snapshots at equal times. An identical incomplete retry remains valid.
- [x] npm run check passed with zero diagnostics. npm test passed 82 tests in eight files. npm run build generated one page. npm run economy:simulate passed eight scenarios in one selected test. npm run rive:check and npm run customer:check each reported zero errors and warnings. No separate shop script exists.
- [x] Chrome production root after service worker activation. A second offline tab entered read-only mode and explicitly took control. A forced checkpoint from the hidden previous owner left the ledger unchanged. Returning to that tab showed the read-only notice. Closing the owner and crashing a subsequent renderer both allowed automatic recovery with Web Locks. Explicit takeover worked with Web Locks disabled on the owner.
- [x] Seeded a completed cup offline and aborted the IndexedDB transaction at the journal write. Gold, journal, customers, economy and room remained unchanged. Double retry recorded one service, one entry, 20 gold and 5 XP. Reload retained the room.
- [x] Repeated offline shop, layout, Rive, emulated touch cancel, paused freeze and thaw, and SVG recovery checks after the fix. Management focused its heading and exposed labels on item buttons. See [performance](PERFORMANCE_BASELINE.md) and [simulation](ECONOMY_BALANCING.md).
- [ ] Review against the supplied checklist. No standalone original Phase 7 brief was found in the repository. Physical Android, TalkBack and human playtesting remain open.

## Phase 8A — Animation renderer optimization, pending review

- [x] Reproduced the licensed splash during active timing, including with a warm offline worker. Moved High preview to setup. Gate the clock on a visible station and mounted control. Use SVG for early starts.
- [x] Native Auto supports eleven station behaviors, server fill, nine portrait behaviors and all six customers. Retain opt-in Rive and static Low and reduced motion. No changes to gameplay rules or save schema.
- [x] npm run check passed on 67 files with zero diagnostics. npm test passed 85 tests across nine files. npm run build produced one static page. npm run economy:simulate passed. npm run rive:check and npm run customer:check each verified with zero errors or warnings.
- [x] Production root, fresh Chrome profiles, network disabled after activation. Verified keyboard, rapid input, emulated touch cancellation, manual pause, freeze, thaw, restored visibility, reduced motion, offline order recovery and four viewport widths. Tested 50 Auto cycles and 50 early-start High cycles. See [evidence and videos](ANIMATION_RENDERER_COMPARISON.md).
- [ ] Physical Android WebView, native process termination, TalkBack, thermal and battery testing remain unverified. Review before another milestone.

## Phase 8B — PWA and offline reliability, pending review

- [x] Verified a 347-file snapshot before changing the shared Phase 7 and 8A worktree. No staging, commit or history rewrite.
- [x] Stable origin-root manifest, portrait preference, original maskable icons, localized installation help, verified offline status, storage persistence request and repair.
- [x] npm run check passed with 70 files and zero diagnostics. npm test passed 88 tests in ten files. npm run build generated one static page. npm run economy:simulate passed. npm run rive:check and npm run customer:check each reported zero errors and warnings.
- [x] Headless Chrome desktop installed and launched the app standalone with the origin unavailable. Separate fresh-process offline restart and reload passed. Verified Practice, Coffee Shop, native blink and pour, inventory, market, management, purchases, paused order recovery, High fallback and warmed High playback. Verified interrupted installation, corrupt and missing files, quota override, injected transaction abort, two-tab takeover, offline activation, old cache cleanup and preserved save records. See [browser scenarios](PWA_SPEC.md) and [measurements](PERFORMANCE_BASELINE.md).
- [ ] Physical Android installation, TalkBack, real OS eviction, browser-specific storage policies, actual migration blocking, Safari and Firefox remain unverified. Stop for review.
