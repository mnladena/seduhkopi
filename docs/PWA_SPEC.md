# Seduh Kopi installation

The static game is designed for one origin served at its root over HTTPS, or localhost for testing. The manifest ID, scope and start URL are all /. Keep the origin and storage keys stable across releases. A different hostname, port or browser profile has separate saves.

The manifest requests standalone windows and portrait orientation. Platforms may override either. The theme is forest #343f35 on cream #f5efe6. Both original opaque PNGs, 192 and 512 px square, support any and maskable purposes. The furthest non-background pixels lie within 37.2% of the side length from the center, inside the 40% safe radius. Apple touch icon metadata points to the 192 px cup.

## Player experience

Open **Install & play offline** or **Pasang & main luring** on Home. English and Indonesian use the existing language preference. In supporting browsers, an install button appears only after the browser supplies a beforeinstallprompt event. Clicking consumes it once. No timer, automatic prompt or nag loop is used. Manual guidance appears when no event exists. Browser eligibility rules still apply.

On iPhone or iPad, try Safari, Share, Add to Home Screen. Other browsers may offer their own installation menus or no installation support. An appinstalled event or standalone display mode marks the current session installed. Detection includes the iOS standalone flag. A regular tab cannot reliably discover installation in another context.

Wait for the verified ready state before disconnecting. A first uncached visit requires connectivity. See [offline behavior](OFFLINE_RELIABILITY.md) and [updates](UPDATE_STRATEGY.md).

## Verification

Run npm run build first. Use Node 22 or later with desktop Chrome. Set CHROME_PATH to the executable when the default Windows or Linux path is unsuitable. The browser suite uses localhost, an ephemeral port and a fresh temporary profile. It does not use the player's browser data. Temporary test directories remain in the system temp folder. Screenshots go there unless --capture is passed.

```sh
node scripts/pwa-browser.mjs --capture
node scripts/pwa-browser.mjs --capture --install
```

The second run uses Chrome's experimental PWA commands over a local debugging pipe. It installs the test origin, selects standalone display, closes the original page, disconnects the origin, launches the app and uninstalls it in cleanup. This exercises Chrome installation separately from the browser's interactive consent dialog. It can create temporary OS integration. Use a disposable profile as provided. Other browser engines, Android launcher behavior and Safari installation require separate checks.

[Installation controls](screenshots/phase8b/installation.png) · [Installed launch](screenshots/phase8b/installed.png) · [Chrome PWA commands](https://raw.githubusercontent.com/ChromeDevTools/devtools-protocol/master/pdl/domains/PWA.pdl) · [Install event support](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeinstallprompt_event) · [Maskable icons](https://web.dev/articles/maskable-icon)
