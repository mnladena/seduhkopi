# Seduh Kopi interaction

Home displays the local shop illustration and a welcome message based on whether the player holds gold. Its menu leads to setup, the V60 book and settings. Language and version appear below the actions. See [screen behavior](NAVIGATION_SPEC.md).

Settings can force reduced motion. The operating system preference always takes priority when enabled. Low graphics uses static SVG and removes shadows and motion. Auto allows optional Rive where available. The checkbox shows the saved preference, independent of system settings.

## V60 interaction

Keep the station above one task panel, centered at a maximum width of 440 px. On short screens shrink the illustration before shrinking controls. Allow vertical scrolling for enlarged text and display cutouts.

1. Configure dose, temperature and grind. The guide opens a native modal before or after a brew. Escape closes it. Hide the guide during timed play.
2. Start moves focus to Hold to pour. Hold Space or the primary pointer. Release, cancellation, lost capture, blur and page hiding end the pour. Tab hiding pauses simulated time.
3. Read the stage prompt, grams and seconds. The first bar tracks total time, the second tracks the current stage. The scale shows cumulative water against the fixed 225 g goal. Keep changing measurements outside live announcements.
4. Show quality and earned gold. Retry repeats the same recipe. Edit recipe returns to setup. Return Home keeps the balance.

## Phase 3 feedback

[Preparation](screenshots/phase3-setup.png) shows the planned ratio, temperature, grind and parameter help. The first-time guide is optional. [During brewing](screenshots/phase3-pour.png), show the cumulative target in the stage heading and the next action above the stage bar. The right-hand time marks the end of that stage. Use a digital minutes:seconds timer.

Pause stops water and simulation time. Back still asks before leaving. Cancel returns focus to Resume if paused, otherwise to Hold to pour. Announce stage changes and completion in the status region. Timer, scale and progress values stay outside live regions. Keep essential instructions in text even when all motion is disabled.

[Evaluation](screenshots/phase3-score.png) shows actual measurements and expandable point deductions. [Journal](screenshots/phase3-journal.png) is below the recipe and guide replay action. Long content scrolls vertically on short phones.

## Accessibility checks

Maintain visible keyboard focus, explicit units and names, 44 px minimum targets and text alongside color. Reduced motion removes transitions and press displacement. Measured contrast ratios are 10.58:1 for forest on panel, 6.87:1 for coffee on cream, 7.49:1 for success on panel, 7.94:1 for warning on panel and 5.25:1 for disabled text on its background.

Check 320×568, 360×640, 390×844, 412×915, 768×1024 and 1440×900. Review [Home](screenshots/phase2-home-390.png), [recipe](screenshots/phase2-setup.png), [pour](screenshots/phase2-pour.png) and [result](screenshots/phase2-result.png). Browser emulation does not establish TalkBack or device compatibility.

## Phase 5 coffee shop

[Home](screenshots/phase5-home.png) offers Open coffee shop, Practice brewing, Recipe book, Brew journal and Settings. Each guest appears at the window with a localized request, difficulty and an order ticket. Display zero-margin targets without ±. Present acceptance and skip together. Keep controls reachable by keyboard and at least 44 CSS pixels high. The order receives focus on arrival, then Accept. Confirm before leaving an accepted order.

The setup card repeats the order targets. Serve receives focus after brewing. The player can remake the cup before service. On a successful save, announce the reaction and show quality, accuracy, earned gold, missed checks and running averages. Focus Next customer. Low and reduced motion show the same text and static SVG. See [small mobile](screenshots/phase5-guest-320.png), [tablet](screenshots/phase5-guest-768.png), [desktop](screenshots/phase5-guest-1440.png) and [service](screenshots/phase5-serve.png).

## Inventory and market

Paired Home shortcuts lead to a shared portrait shelf. Each bag has adjacent text, stock, availability and either price or estimated standard brews. Expand history for recent net changes. Purchase confirmation defaults to Cancel. Cancel restores the product button. Success focuses the market heading and announces the result. Setup shows dose cost, low stock, conditional relief and a way to park an unaffordable recipe. Recovery summarizes the guest, selected bean, recipe and last saved reading before resuming paused. See [mobile market](screenshots/phase6-market-320.png) and [recovery](screenshots/phase6-recovery.png).
