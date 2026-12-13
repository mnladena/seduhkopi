# V60 tickets

The read-write visit transaction assigns a positive encounter number. The stable ticket ID is `v60-{journal epoch}-{encounter}`. Select the customer by (encounter − 1) modulo six in the order below. New visits rotate across reloads. No randomness or real clock drives preferences. A localized description is the customer's second dialogue line, accompanied by numeric requirements and difficulty.

Every order requests 15 g coffee, 225 g water, 93 °C, medium grind and 1:15. The [existing penalties](SCORING_SPEC.md) reference those exact values. Changing the target for one guest could make an accurate order lose quality. The implementation varies margins and minimum quality instead. The original 165 simulated seconds, 3× time, pour windows, 4.5 g per simulated second and reward function remain unchanged.

| Guest | Difficulty | Dose ±g | Water ±g | Temperature ±°C | Ratio ± | Minimum quality |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Ardi | Relaxed | 1 | 10 | 2 | 1 | 70 |
| Nisa | Relaxed | 1 | 12 | 3 | 1 | 65 |
| Pak Budi | Standard | 0 | 6 | 2 | 0.6 | 80 |
| Maya | Standard | 0 | 8 | 1 | 0.8 | 78 |
| Raka | Standard | 0 | 5 | 2 | 0.5 | 76 |
| Dimas | Precise | 0 | 3 | 0 | 0.3 | 90 |

## Lifecycle

Arrival enters ordering after 450 ms or immediately in simple graphics. Accept moves to accepted setup. Start enters brewing. At completion the engine stops and the existing bounded finale ends in serving. A remake returns to accepted without saving. Serve enters saving and locks the action. A successful commit opens reaction. Next or Skip enters leaving for 320 ms, then completed and a fresh arrival. Simple mode skips exit motion.

Back during setup, brewing or serving requests confirmation. Cancelling resumes the same order. Confirming abandons the cup without payment. Back before acceptance or after reaction returns Home. An in-flight save remains independent of navigation. Reload preserves the accepted order, paid attempt or completed cup. Serve adds a session receipt for payment retries. The transition table rejects illegal edges. No timeout forces a sale or refusal.

## Attempt identity

Accept saves a draft. Starting atomically consumes the configured dose and assigns an attempt receipt. Remaking replaces the finished attempt with a fresh draft on the same visit. Serving checks the current attempt. [Recovery details](ACTIVE_ORDER_RECOVERY.md).
