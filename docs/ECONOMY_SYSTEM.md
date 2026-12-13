# Shop economy

Each save starts with [150 g of Gayo](INVENTORY_SYSTEM.md). Check Inventory for stock, collection progress and the most recent 40 movements. The spending and revenue totals cover that window only. Use Coffee Market to buy one sealed 100 g pack at a time. The purchase function also accepts positive safe-integer pack counts.

## Transaction boundaries

- `catalog.ts` holds prices and rules. `unlocks.ts` derives eligibility from lifetime customers served. `market.ts` verifies affordability and unlocks. `inventory.ts` rejects unsafe integers and negative balances.
- `economy.ts` applies immutable commands. A purchase captures the journal epoch and next movement sequence when confirmation opens. The writer checks that token against the latest stored state. An intervening movement invalidates the request, including after old receipts expire. Review current balances before retrying.
- `storage.ts` reads gold, journal, customers and economy in one IndexedDB read-write transaction. A throw aborts it. Only completion publishes the result. Purchases write cost and stock together. Shop starts write an attempt, debit and initial snapshot together. Service rechecks a finished attempt against the existing score and satisfaction functions, then writes payment, journal, customer receipt and cleared active order together.
- Starter, bought, used, income and relief movements have signed gram and gold deltas. Zero-score cups still record income of zero. Checkpoints do not displace movement history.

Gold remains round(score / 5). Practice pays at completion. Shop pays at Serve. No other revenue, penalty or bean multiplier applies. See [simulated outcomes](ECONOMY_BALANCING.md), [catalog](COFFEE_CATALOG.md) and [recovery](ACTIVE_ORDER_RECOVERY.md). Local data is player-controlled and carries no anti-cheat guarantee.
