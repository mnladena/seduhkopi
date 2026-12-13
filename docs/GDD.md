# Game design
Seduh Kopi is a cozy portrait coffee simulator. MVP: choose dose (10–25g), temperature (80–100C), grind, start, hold to pour, rest, receive score and gold, repeat. Recipe baseline 15g/225g at 93C, medium grind. Simulated time 3x; flow 4.5g/s; cap 250g. Bloom 0–10s to 45g; rest to 40; pour 40–55 to 105g; 70–85 to 165g; 100–115 to 225g; drawdown to 165s. Release early to avoid overshoot. Score subtracts dose, temperature, grind, ratio, checkpoint errors and water outside windows; gold rounds score/5. This is a game model, not a physical extraction simulation. Future: customers, preferences, equipment, inventory, recipes, decor. No purchases in MVP.

## Phase 2 loop

Home leads to setup, the V60 recipe book or settings. Setup and results also expose the same guide. Retry immediately starts a fresh timer with the selected recipe. Abandonment requires confirmation and pays nothing. The result screen shows the quality score, reward and updated balance. Reset clears the balance only after confirmation. No additional brewing method or currency is introduced.
