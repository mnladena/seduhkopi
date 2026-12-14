# Economy simulation

Run `npm run economy:simulate`. The deterministic Vitest scenario uses the game command handlers and V60 engine. These are modeled outcomes, not player observations. Columns give cumulative results at 10, 50 and 100 visits or Practice attempts. Stock sums whole grams across all products. Unlocked counts include Gayo.

Start with 150 g Gayo and zero gold except for premium, which starts with 10,000 gold. Buy one pack when needed. Unless stated otherwise use 15 g Gayo, standard grind and temperature, pour exactly to all four targets and serve every cup.

| Scenario | Visits | Served | Revenue | Purchases | Stock g | Unlocked | Gold | Relief claims |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| standard | 10 | 10 | 200 | 0 | 0 | 3 | 200 | 0 |
| standard | 50 | 50 | 1000 | 240 | 0 | 6 | 760 | 0 |
| standard | 100 | 100 | 2000 | 560 | 50 | 6 | 1440 | 0 |
| poor | 10 | 10 | 20 | 0 | 0 | 3 | 20 | 0 |
| poor | 50 | 50 | 96 | 80 | 0 | 6 | 16 | 26 |
| poor | 100 | 100 | 192 | 160 | 0 | 6 | 32 | 62 |
| premium25 | 10 | 10 | 100 | 90 | 100 | 3 | 10010 | 0 |
| premium25 | 50 | 50 | 500 | 705 | 200 | 6 | 9795 | 0 |
| premium25 | 100 | 100 | 1000 | 1550 | 250 | 6 | 9450 | 0 |
| small10 | 10 | 10 | 130 | 0 | 50 | 3 | 130 | 0 |
| small10 | 50 | 50 | 650 | 160 | 50 | 6 | 490 | 0 |
| small10 | 100 | 100 | 1300 | 360 | 50 | 6 | 940 | 0 |
| remake | 10 | 10 | 200 | 40 | 55 | 3 | 160 | 0 |
| remake | 50 | 50 | 1000 | 360 | 60 | 6 | 640 | 0 |
| remake | 100 | 100 | 2000 | 760 | 55 | 6 | 1240 | 0 |
| abandon | 10 | 7 | 140 | 0 | 0 | 2 | 140 | 0 |
| abandon | 50 | 34 | 680 | 240 | 0 | 5 | 440 | 0 |
| abandon | 100 | 67 | 1340 | 560 | 50 | 6 | 780 | 0 |
| practice | 10 | 0 | 200 | 0 | 150 | 1 | 200 | 0 |
| practice | 50 | 0 | 1000 | 0 | 150 | 1 | 1000 | 0 |
| practice | 100 | 0 | 2000 | 0 | 150 | 1 | 2000 | 0 |

- Poor stops at 45 g. Use 10 g if exactly that much remains and gold is below 40. Claim relief only when eligible. This strategy depended on 62 claims over 100 visits.
- Premium uses 25 g of the most recently unlocked bean. Switching origins strands leftovers. The dose and ratio penalties reduce revenue. Small uses 10 g throughout.
- Remake discards every third finished cup and repeats once. Abandon exits every third started attempt.
- Practice submits perfect journal entries. Unlimited free gold makes it the fastest way to accumulate gold at equal quality. It cannot unlock products. The existing reward rule is unchanged.

Gayo minimizes spend at equal quality. Premium products offer collection value only. Relief can subsidize repeated weak cups, but cannot stack. Test these incentives before proposing any balance changes.

## Phase 7 furnishing simulation

The furnish scenario follows standard service and buys at most one display after each sale. It selects the cheapest unlocked unowned item and reserves 40 gold for Gayo. Purchases include beans and displays.

| Served | XP | Level | Owned | Revenue | Purchases | Gold | Stock g | Relief |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 10 | 50 | 2 | 2 | 200 | 150 | 50 | 0 | 0 |
| 50 | 250 | 3 | 6 | 1,000 | 880 | 120 | 0 | 0 |
| 100 | 500 | 4 | 9 | 2,000 | 1,810 | 190 | 50 | 0 |

At 100 perfect services, 560 gold went to beans and 1,250 to displays. The guest requirement kept the shop at level 3 after 50 services despite reaching 250 XP. Playtest affordability with less accurate pours before changing prices.
