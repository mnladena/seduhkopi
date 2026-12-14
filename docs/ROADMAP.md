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

Review the [source kit](../assets-source/rive/brewing/README.md), registered poses and [animation plan](RIVE_ANIMATION_SPEC.md). The original SVG remains the fallback.

## Phase 4B — Local animation production

[Editable RML and CLI export](RIVE_SPEC.md#phase-4b-local-export) available for review.

## Phase 4C — Runtime integration ready for review

[Runtime](RIVE_RUNTIME_INTEGRATION.md) and [browser measurements](PERFORMANCE_BASELINE.md) cover the committed export, offline caching, SVG fallback and bounded finale.

## Phase 5 — Customer system ready for review

Six original guests, deterministic V60 orders, serving, reactions and bounded progression. See [customer system](CUSTOMER_SYSTEM.md). Practice remains available separately.

## Phase 6 — Economy and inventory

Six products, stock, atomic purchases and brewing receipts, offline ticket recovery and [economy simulations](ECONOMY_BALANCING.md). Awaiting review.

## Phase 7 — Shop management, pending review

Manage decorations and equipment, earn reputation through service and unlock four shop levels. See the [save rules](SAVE_SCHEMA.md) and [verification results](TASKS.md).

## Phase 8A - Animation renderer evaluation, pending review

Auto uses native SVG. High retains opt-in Rive previews. See the [measurement report](ANIMATION_RENDERER_COMPARISON.md). The next decision depends on physical WebView testing and visual review.

## Phase 8B - PWA and offline reliability, pending review

See [installation](PWA_SPEC.md), [offline recovery](OFFLINE_RELIABILITY.md) and [safe updates](UPDATE_STRATEGY.md). Chrome desktop verification is complete.

## Proposed Phase 8C - Device validation and playtesting

Test physical browser installation, storage pressure, low-end cold launches, multiple windows and update recovery before extending scope.

Observe low-stock recovery, Practice income and the appeal of more expensive beans before adjusting any rules.

Playtest order clarity, review reaction thresholds against real play data and check the plan splash across renderer switches.

Validate touch, safe areas, backgrounding, cold launch and performance on low-end Android. Test TalkBack and Indonesian copy on the existing V60 interface.

## Later candidates

- Review shop progression costs and unlock timing after playtesting the brew loop.
- Confirm Android identity, signing and release requirements before distribution.

Each milestone requires its own scope and approval.
