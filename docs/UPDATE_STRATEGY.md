# Safe application updates

Each production build hashes paths, file contents and the generated resource maps. The worker uses a release-specific seduh-kopi cache name. Every core request includes the build's SHA-256 integrity value. Installation uses one Cache.addAll batch. An unavailable file, hash mismatch or quota failure rejects the new installation. An empty candidate cache can remain until a later successful activation.

## Application boundary

The browser's waiting lifecycle is the update lock. No skipWaiting call, automatic reload, takeover message or application timer forces a release change. A waiting worker cannot replace a worker that still has controlled clients. This protects brewing, accepted orders, completed cups, migrations and all purchase/save transactions without relying on a racing tab vote. The initial successful installation claims open clients.

Home displays the localized update notice when the controller is ready, with no pending save, active ticket or open modal. Finish the current order and confirm saving first. Close all game tabs and installed windows, then reopen. A background window may keep the release waiting. The last client leaving allows activation even offline if the candidate was fully installed. Browser shutdown during an unsaved action can still lose uncommitted work.

Activation copies only matching previously cached optional bytes. It deletes older cache names matching the game's release patterns. It leaves other named caches, IndexedDB and preferences alone. A changed optional file must warm again on High. An older controlled client will reject changed bytes for a missing asset rather than combine releases. Reconnect and close the old windows to obtain a complete release.

## Regression scenario

The [browser suite](PWA_SPEC.md) serves a deliberately unavailable logo for a candidate and verifies the prior cache remains usable. It then serves a changed document and matching worker to a paused order with a second read-only tab. It checks the original ledger, closes the owner, takes control, restores the saved cup and confirms abandonment before showing the [notice](screenshots/phase8b/update.png). The test closes all game pages while the server is disconnected. It checks the next offline document marker, cache name, old cache cleanup, balance, inventory, ownership, customers and journal. These are local test releases only.

See [the service worker lifecycle](https://web.dev/articles/service-worker-lifecycle).
