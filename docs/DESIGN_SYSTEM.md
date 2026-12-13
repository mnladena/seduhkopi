# Seduh Kopi design system

Import src/styles/game.css once through GameShell. Its tokens.css defines the six brand colors and semantic roles. Use --page and --surface for backgrounds, --text and --secondary for copy, --button and --on-button for actions, --pressed for active input, --success for outputs and --warning for errors and focus. Pair --disabled with --disabled-text.

Use --display for headings and --body for controls. Type steps are --small, --normal, --large, --title and --metric. Use --xs through --xl for 4, 8, 12, 16 and 24 px spacing. Use --radius, --round and --pill with --edge, --shadow and --lift. The stream uses --overlay. Buttons use --quick and --ease. The shell respects --top, --bottom, --left and --right. --target is 48 px, or 44 px on short screens.

## Component usage

Import components from src/components. GameShell owns the single Alpine brewing scope. Keep game rules in src/game/brew.ts.

| Component | Contract |
| --- | --- |
| GameHeader | Place once inside GameShell with a GameModal. Includes GoldCounter and guide trigger. |
| GoldCounter | Reads gold and labels the coin. |
| GamePanel | Wrap related controls. Pass Alpine visibility attributes through to the section. |
| RecipeCard | Includes the recipe inputs and loading-aware start action. |
| GameButton | Supply slot text or x-text, event attributes and native disabled state. Use aria-pressed for a held action. |
| IconButton | Pass icon (help, back or close), a translation key for label and a click handler. |
| GameModal | Use one native dialog per shell. Call ask with guide, reset or abandon. |
| StatDisplay | Supply label and a trusted Alpine expression string as value. |
| ProgressBar | Pass label, max and a trusted Alpine expression string as value. |
| StageIndicator | Announces hint changes and completion. |
| GameToast | Shows storage messages in a status region. |

Home, Settings and RecipeBook mount through Alpine templates. Language shares one preference between screens. Use .pair for side-by-side secondary actions, .light for secondary buttons and .danger for destructive actions. Keep a separate confirmation step for destructive actions. The .simple class suppresses movement and shadows. Use translated label expressions for StatDisplay and ProgressBar.

No component adds a separate JavaScript runtime. Use native range, select, progress and dialog behavior.
