# Recovering a ticket

Home offers Resume order when a ticket exists. Open the summary, then resume or go Home. Practice and market access remain available while a ticket is parked.

1. Accept stores the deterministic visit and order ID, draft ID, recipe, bean and guide flag. Setup changes save the draft. A reload before Start restores setup.
2. Start validates the draft and constructs a Session before committing grams and an attempt token. A repeated start for the old draft fails. The token survives eviction from the movement list.
3. During a brew, save simulated seconds, water, outside-window water and checkpoint weights on input or pause edges and every three simulated seconds. Resume reconstructs a paused Session with pouring off. Closed time adds nothing. A crash can roll back to the last successful save, usually about one real second. A failed write can widen that gap. A committed dose always has at least the initial snapshot.
4. A complete snapshot restores Serve with quality and satisfaction recalculated. Failed final saves offer retry. Serve retains the pending session receipt until commit. Losing the tab before commit still leaves the completed cup in IndexedDB for manual service. Duplicate service cannot pay twice.
5. Remake creates a new draft tied to the previous attempt. Confirming abandonment clears the active state without refund. Confirmed progress reset clears the entire ticket.

Invalid versions, stock, receipt identities or malformed snapshots stop writes and surface a save warning. Preserve the database for investigation before considering a destructive reset. No automatic repair is attempted. Use one playing tab. Transactions serialize debits, but simultaneous play of the same attempt in multiple tabs can race forward checkpoints. Reload to reconcile stale UI.
