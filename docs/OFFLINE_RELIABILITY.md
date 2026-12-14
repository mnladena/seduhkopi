# Offline reliability

## Downloads

The production build generates two lists with SHA-256 integrity values. Each origin-root installation has the following resource groups.

| Group | Contents | Policy |
|---|---|---|
| Shell | Root HTML, entry JS, CSS, manifest and app icons | Required |
| Core gameplay | UI, bean packs, room layers, decorations and equipment | Required |
| Native SVG | Station and all six portrait templates inside the HTML | Required once |
| Deferred module | Local customer dialogue, imported on first visit | Cached with core |
| High | Rive JS, WASM URL module, WASM, customer and brewing files | Only on explicit High use |

The worker itself is managed by the browser. Standalone copies of the inlined SVG files remain in dist. The worker skips those duplicates. Core readiness does not depend on optional coverage or save availability.

## Checks and repair

The Home disclosure shows preparation and verification status. A controlled page asks the worker over a MessageChannel to read and digest every required response. High also checks all five optional files locally. An absent response, corrupt body, exception or timeout cannot produce a fresh ready verdict. Verification runs after control, on opening the panel, returning to a visible tab, connectivity changes and manual retry. A report describes the last check. Browser connectivity events alone cannot guarantee origin reachability.

Cached requests validate bytes before returning them. Missing or damaged resources can be fetched only with the expected release integrity. Navigation also checks the entry script and CSS to avoid a blank cloaked page. When the worker remains registered but the shell is incomplete offline, it returns a [bilingual recovery page](screenshots/phase8b/shell-recovery.png). Reconnect and reload. If the entire registration is gone, the browser may show its own error. The first uncached launch needs a reachable origin.

For an [incomplete download](screenshots/phase8b/incomplete.png), reconnect and use Check & repair downloads on Home. This rechecks required files, downloads failed entries and checks for a worker update. It never requests optional animations. When permitted, the browser may keep playing using a verified network response even if caching fails. For a [quota error](screenshots/phase8b/quota.png), check permissions and free space outside the game's site data. Clearing site data also deletes local progress.

## Save safety

IndexedDB still owns progress and the active ticket. Cache repair never resets it. A blocked database upgrade rejects the open attempt. A later successful open after rejection closes the unused connection. Version changes release database handles. Failure during ownership preparation also closes the connection. Save failures retain the existing retry and recovery paths. Check the last saved state before repeating an action. A browser crash can lose actions since the last committed checkpoint.

Request persistent storage only by pressing the Home control, when supported. The browser decides whether to grant it. Persistence reduces eviction risk. It cannot protect against clearing, uninstall behavior or device loss. There is no cloud backup. A browser that evicts the entire origin can leave no recoverable save or evidence distinguishing eviction from first use. See [StorageManager.persist](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist).

## Evidence

The [Chrome test](PWA_SPEC.md) used a new browser process with the same temporary profile, an unreachable origin and emulated offline networking. It exercised Home, Practice, Market, Inventory, Management, customer ordering, a keyboard pour and offline paused recovery. It seeded 400 gold, injected an IndexedDB abort, checked rollback, then bought Gayo for 40 and Monstera for 60. It checked the remaining 300 gold and placement. A separate test used Chrome's per-origin quota override while repairing corrupt and missing cache entries. The worker reported failure and recovered after releasing the quota limit. These are controlled failure scenarios. Forced OS eviction and a physical device upgrade were not reproduced.

[Offline Home](screenshots/phase8b/offline.png) · [Customer](screenshots/phase8b/customer.png) · [Pour](screenshots/phase8b/brewing.png) · [Recovered cup](screenshots/phase8b/recovery.png) · [High fallback](screenshots/phase8b/optional-offline.png)
