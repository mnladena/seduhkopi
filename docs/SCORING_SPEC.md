# Scoring and evaluation

The existing game model starts with 100 points. Brew.penalties() exposes the same deductions used by Brew.score().

| Deduction | Points |
| --- | --- |
| Dose | 3 × absolute difference from 15 g |
| Temperature | 2 × absolute difference from 93 °C |
| Grind | 0 for medium, otherwise 12 |
| Ratio | 3 × absolute difference between final water / dose and 15 |
| Pour accuracy | 0.15 × sum of absolute cumulative checkpoint errors in grams |
| Timing | 0.3 × grams delivered outside the four pour windows |

Subtract the full-precision sum, round with Math.round and clamp to 0–100. Award Math.round(score / 5) gold. The result rounds individual deductions to one decimal for display. Their displayed sum can differ from the final rounded loss. There are no independent sub-scores.

Feedback selects the largest deduction. Ties keep the first row in the table. Checkpoint advice uses the direction of the largest absolute miss. Zero deductions produce a precise-brew message. Results are gameplay feedback, not sensory predictions. Perfect means a final rounded score of 100. A new best must exceed the previous best, initially zero.

Tests cover exact targets and 20 gold, a 58-point recipe and 12 gold, a dry brew scoring zero, and excessive pouring. No changes to penalties or rewards.
