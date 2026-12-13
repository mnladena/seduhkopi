# Customer satisfaction

Quality Q is the existing integer V60 score. Evaluate six independent binary checks at completion.

1. Actual coffee dose lies within the requested dose margin.
2. Actual final water lies within the water margin.
3. Selected temperature lies within the temperature margin.
4. Selected grind matches exactly.
5. Actual water divided by actual dose lies within the ratio margin.
6. Q meets or exceeds the customer's minimum.

[Ticket margins](ORDER_SYSTEM.md) are inclusive. A 1e-9 allowance absorbs floating-point error. Missing a minimum loses one check. The player can still serve. Let H be the number of checks passed. Accuracy is 100 × H / 6. Only the displayed percentage is rounded. Satisfaction is clamp(round((7 × Q + 50 × H) / 10), 0, 100). This gives 70% weight to brewing quality and 30% to order accuracy.

| Satisfaction | Label | Expression and dialogue |
| --- | --- | --- |
| 90–100 | Very satisfied | Happy, positive |
| 80–89 | Satisfied | Happy, positive |
| 60–79 | Neutral | Neutral |
| 40–59 | Disappointed | Disappointed, negative |
| 0–39 | Very disappointed | Disappointed, negative |

A quality of 97 with six checks gives 98 satisfaction and 19 gold. Only quality controls gold through round(Q / 5). There are no tips or penalties. Dialogue describes simulated reactions and makes no sensory predictions.
