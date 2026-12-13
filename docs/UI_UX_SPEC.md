# Seduh Kopi interaction

Home displays the local shop illustration and a welcome message based on whether the player holds gold. Its menu leads to setup, the V60 book and settings. Language and version appear below the actions. See [screen behavior](NAVIGATION_SPEC.md).

Settings can force reduced motion. The operating system preference always takes priority when enabled. Low graphics uses static SVG and removes shadows and motion. Auto allows optional Rive where available. The checkbox shows the saved preference, independent of system settings.

## V60 interaction

Keep the station above one task panel, centered at a maximum width of 440 px. On short screens shrink the illustration before shrinking controls. Allow vertical scrolling for enlarged text and display cutouts.

1. Configure dose, temperature and grind. The guide opens a native modal before or after a brew. Escape closes it. Hide the guide during timed play.
2. Start moves focus to Hold to pour. Hold Space or the primary pointer. Release, cancellation, lost capture, blur and page hiding end the pour. Tab hiding pauses simulated time.
3. Read the stage prompt, grams and seconds. The progress bar tracks the 225 g target. Keep changing measurements outside live announcements.
4. Show quality and earned gold. Retry repeats the same recipe. Edit recipe returns to setup. Return Home keeps the balance.

## Accessibility checks

Maintain visible keyboard focus, explicit units and names, 44 px minimum targets and text alongside color. Reduced motion removes transitions and press displacement. Measured contrast ratios are 10.58:1 for forest on panel, 6.87:1 for coffee on cream, 7.49:1 for success on panel, 7.94:1 for warning on panel and 5.25:1 for disabled text on its background.

Check 320×568, 360×640, 390×844, 412×915, 768×1024 and 1440×900. Review [Home](screenshots/phase2-home-390.png), [recipe](screenshots/phase2-setup.png), [pour](screenshots/phase2-pour.png) and [result](screenshots/phase2-result.png). Browser emulation does not establish TalkBack or device compatibility.
