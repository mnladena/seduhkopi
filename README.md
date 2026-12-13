# Brew & Bloom
Web-first V60 simulator. Node 22 recommended.

```sh
npm install
npm run dev
npm run check
npm test
npm run build
npm run preview
```
Use preview on localhost or HTTPS for service worker testing; wait for installation before going offline. Host at origin root. Native builds bundle dist and do not register a service worker. See docs/CAPACITOR.md. Start Codex in this directory and paste CODEX_PROMPT.md. A real brewing.riv is not included; SVG works independently. Dependency versions are starting constraints, not verified lockfile versions.
