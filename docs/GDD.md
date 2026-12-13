# Game design
Seduh Kopi is a cozy portrait coffee simulator. MVP: choose dose (10–25g), temperature (80–100C), grind, start, hold to pour, rest, receive score and gold, repeat. Recipe baseline 15g/225g at 93C, medium grind. Simulated time 3x; flow 4.5g/s; cap 250g. Bloom 0–10s to 45g; rest to 40; pour 40–55 to 105g; 70–85 to 165g; 100–115 to 225g; drawdown to 165s. Release early to avoid overshoot. Score subtracts dose, temperature, grind, ratio, checkpoint errors and water outside windows; gold rounds score/5. This is a game model, not a physical extraction simulation. Equipment and decor remain future possibilities.

## Phase 2 loop

Home leads to setup, the V60 recipe book or settings. Setup and results also expose the same guide. Retry immediately starts a fresh timer with the selected recipe. Abandonment requires confirmation and pays nothing. The result screen shows the quality score, reward and updated balance. Reset requires confirmation. No additional brewing method or currency is introduced.

## Phase 3 V60 polish

Choose the optional [guide](TUTORIAL_SPEC.md), adjust the recipe, then follow cumulative targets and rest between pours. Pause and resume never award points. The [scoring model](SCORING_SPEC.md) retains its original penalties and gold calculation. The [journal](SAVE_SCHEMA.md) tracks completed sessions, best, average and perfect scores. Reset clears journal and gold together. There are no progression bonuses.

## Phase 5 customer loop

Choose a pressure-free Practice brew or [Coffee Shop Mode](CUSTOMER_SYSTEM.md). The shop rotates six [guests](CUSTOMER_DESIGN.md) through a [V60 ticket](ORDER_SYSTEM.md), preparation, brewing, service and a short reaction. The player may skip freely or remake with another dose. Only served cups enter both the brewing journal and customer history. [Satisfaction](CUSTOMER_SATISFACTION.md) affects reactions and statistics. There are no new currencies, tips or patience timers.

## Bean collection

Choose the origin during shop setup. Serving unlocks six origins over 50 guests. Every cup uses the existing V60 scoring rules. Practice supports risk-free learning and recovery. [Economy](ECONOMY_SYSTEM.md) and [balancing](ECONOMY_BALANCING.md) describe the tradeoffs.
