# Local save schema

Keep IndexedDB brew-bloom at database version 1 and use its existing save store. The gold key remains a nonnegative safe integer. The journal key holds a separately versioned object. A missing key means an empty journal and leaves existing gold untouched. Old balances cannot establish historic brew counts.

| Journal field | Meaning |
| --- | --- |
| version | 1 |
| epoch | 0 initially, reset timestamp after confirmation |
| count, sum, best, perfect | All completed sessions, score sum, highest score and count of scores equal to 100 |
| recent | Newest 20 entries with unique id, score, water in grams and at in Unix milliseconds |

Display the average as sum / count when count is positive. Never derive lifetime totals from the bounded list. Unknown or malformed journals block updates and surface a localized error. Reset replaces both records in one transaction and retains language, graphics, reduced motion and tutorial preferences.

## Commit and retry

Completion detaches the session and timer before saving. Each result gets one timestamp and random identifier. A single read-write transaction reads current balances, rejects repeated recent IDs and writes gold and journal together. Commit updates the UI. An abort leaves both prior values intact and offers Retry save. Starting another session waits for a successful retry or reset.

Before writing, the tab stores the entry, previous count and epoch at seduh-kopi.pending.v1 in sessionStorage. Success clears it. Reload retries an uncommitted entry only in the same epoch, within the 20-entry receipt window and without an existing ID. This bounds deduplication storage. A closed tab, disabled sessionStorage or an expired receipt window can lose an uncommitted result. There is no cloud recovery. Active sessions never survive reload.

## Customer records v1

The brew-bloom database stays at version 1. Existing saves without the customers key in save start with zero customer statistics. No historic solo brews become customer orders. The first visit writes only customers. Existing gold, journal, settings and tutorial state remain intact.

The version 1 customers object contains encounters, served, sum, highest, satisfied and recent. Each recent receipt stores visit, stable customer ID and integer satisfaction. Keep the latest 20 served orders. Lifetime counters cover older orders. Each arrival reserves a visit in a serialized IndexedDB transaction, including skips. Reset replaces customers, gold and journal together and changes the journal epoch.

In Practice the existing commit point is simulation completion. In Shop the completion screen holds an unserved cup in memory. Only Serve creates a sessionStorage pending entry with delivery metadata and the deterministic ticket ID. The read-write transaction validates the visit, epoch, customer and satisfaction and rejects duplicate or expired tickets before applying the original reward. One transaction writes all three records. The journal retains the original entry shape. The pending marker is removed after commit. Retry and same-tab reload reuse the receipt. Recovery validates both the existing journal window and the shop window. A visit expires after 20 newer visits, including visits from another tab. A closed tab, disabled sessionStorage or expired receipt can lose an uncommitted sale. Reloading before Serve abandons the cup.
