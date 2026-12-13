# V60 brewing

Choose 10–25 g of coffee, 80–100 °C and fine, medium or coarse grounds. The standard recipe uses 15 g at 93 °C and medium grind. The setup ratio divides the fixed 225 g goal by the chosen dose. Result ratio uses actual poured water. Changing dose does not scale the pour schedule.

| Stage ID | Simulated seconds | Action |
| --- | --- | --- |
| 0 | 0–10 | Wet the grounds to 45 g |
| 1 | 10–40 | Rest |
| 2 | 40–55 | Pour to 105 g |
| 3 | 55–70 | Rest |
| 4 | 70–85 | Pour to 165 g |
| 5 | 85–100 | Rest |
| 6 | 100–115 | Pour to 225 g |
| 7 | 115–165 | Let the coffee drain |
| 8 | 165 | Show results and save once |

Windows include their start and exclude their end. Each target is cumulative. The game records water at each window end. Flow is 4.5 g per simulated second up to 250 g. Water can still flow during rests or drawdown. The game does not stop automatically at the target. The 0.05 g display tolerance affects cues only.

## Clock and input audit

Phase 2 sampled the latest held state for the entire preceding 100 ms. A short tap could vanish or receive credit before its start. Session now advances to the input boundary using the old state, then changes the held state. It accepts a monotonic timestamp and caps one elapsed step at 250 real ms. The existing 3× multiplier gives 55 real seconds for an uninterrupted brew. Long stalls still slow the game. Rendering never drives the clock.

One primary pointer or Space owns a pour. Release, cancellation, lost capture, blur, pause, modal entry and page hiding end it. Pause clears the interval. Resume starts with a fresh clock and no held input. The same clock runs guided and unguided play.

The bloom requires an immediate hold for an exact 45 g. Later pours have about 1.67 simulated seconds of slack. This asymmetry remains deliberate for compatibility. No balance changes. See [scoring](SCORING_SPEC.md).
