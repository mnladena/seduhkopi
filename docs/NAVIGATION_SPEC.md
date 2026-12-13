# Game navigation

One static page owns one Alpine scope. Screen is a TypeScript union in src/game/session.ts. Transitions run in src/game/brewing.ts. There is no route dependency or URL-based session restoration.

| Screen | Entry and focus | Back |
| --- | --- | --- |
| Home | Initial load or reload. Returning restores the initiating menu button. | Browser or Android host handles exit. |
| Recipe setup | Start brewing or Edit recipe. Focus the dose slider. | Home |
| Brewing | Brew now or Retry. Focus Hold to pour. | Pause and confirm abandonment. |
| Result | The engine finishes once. Focus Retry after saving. | Home |
| Recipe book | Focus its heading. | Home |
| Settings | Focus its heading. | Home |

Leaving Home pushes one same-document history entry. Setup, brewing, result and retry share that entry. Browser Back consumes it. When confirmation is needed, the controller restores the entry before opening the dialog. Back in an open dialog dismisses it first. Forward never replays a session or reward. A browser may show its own unload prompt during brewing.

A native dialog contains the guide, abandon or reset prompt. Cancel receives initial confirmation focus. Canceling abandonment returns to the pour control with pouring stopped. Confirming abandonment discards the engine and returns Home. Confirming reset clears gold and the journal. The recipe book includes the journal and opens guided setup on replay. Pause stays on the brewing screen. Dismissing abandonment while paused restores Resume.

The timer runs only with a visible active engine and no modal. Visibility and page lifecycle events clear the interval, release input and reset the time origin before restarting. Abandonment disposes of the renderer and engine immediately. Completion stops the engine and saves immediately. The renderer can stay visible for 650 ms before Result. Back skips the remaining transition and returns Home.

## Android boundary

A WebView forwarding history uses the same popstate handler. On Android the controller also listens for hardware Back when the native [Capacitor App plugin](https://capacitorjs.com/docs/v7/apis/app) is available. At Home that handler calls exitApp. This repository includes neither that plugin nor an Android shell. Confirm native integration and device behavior before release.

## Coffee shop and journal

Home also opens a dedicated Journal or the counter. The counter shares a single history entry with order preparation, brewing, service and reaction. Accept and remake reuse setup. Each guest is a state transition within the counter. Browser Back confirms an unserved accepted order and otherwise returns Home. See [ticket states](ORDER_SYSTEM.md).
