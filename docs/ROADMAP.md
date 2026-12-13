# Seduh Kopi roadmap

## Phase 0 — Foundation

Audit the starter, align the brand, verify the locked stack and preserve the V60 loop. Check offline reload, SVG, input cancellation and saves. Record device gaps in [TASKS.md](TASKS.md). Stop for approval.

## Phase 1 — Design system, complete

Review the V60 screen, original SVG assets, responsive layouts and [design system](DESIGN_SYSTEM.md). Gameplay and storage rules remain unchanged.

## Phase 2 — Home and navigation, complete

Home, recipe setup, brewing, results, recipe book and settings share Indonesian and English copy. Verify saved gold across updates and review the offline experience.

## Phase 3 — V60 gameplay polish, complete

Review [input timing](BREWING_SPEC.md), [feedback](SCORING_SPEC.md), the optional tutorial and local records. The recipe and reward balance are unchanged.

## Phase 4A — Rive asset preparation, ready for review

Review the [source kit](../assets-source/rive/brewing/README.md), registered poses and [animation plan](RIVE_ANIMATION_SPEC.md). The static application still uses the original SVG.

## Phase 4B — Proposed manual authoring

After approval, use the [editor guide](RIVE_EDITOR_GUIDE.md) to create, inspect and export BrewingStation. Keep the candidate outside public during review.

## Phase 4C — Blocked on a real export and approval

Validate a genuine brewing.riv against [RIVE_SPEC.md](RIVE_SPEC.md). Resolve sizing and binding checks, compare the SVG baseline and measure device performance before enabling the animated renderer.

Validate touch, safe areas, backgrounding, cold launch and performance on low-end Android. Test TalkBack and Indonesian copy on the existing V60 interface.

## Later candidates

- Scope shop progression separately after playtesting the brew loop.
- Confirm Android identity, signing and release requirements before distribution.

Each milestone requires its own scope and approval.
