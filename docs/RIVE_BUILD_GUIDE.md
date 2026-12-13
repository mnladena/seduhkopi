# Local Rive build

Normal npm install and npm run build use the committed export and need no Rive account or CLI. Keep the lockfile and matching @rive-app/canvas WASM together. Build the game from the repository root.

For animation changes only, finish [source checks](RIVE_CLI_WORKFLOW.md) and inspect the Git diff. Run `rive whoami` and, only if signed out, `rive login` in Git Bash. Approve the official device prompt. Keep credentials and device codes out of Git and logs.

```bash
npm run rive:build
npm run check
npm test
npm run build
```

The first command invokes `rive assets-source/rive/brewing/authoring --publish=local --output-dir=../../../../public/rive`. The output path is relative to the authoring directory. It overwrites public/rive/brewing.riv on disk. The workflow has no web publication or deployment step. The Phase 4B export has no scripts and includes the plan's splash screen. Account and CLI changes may affect the output bytes.

Verify the game using the [runtime checklist](RIVE_RUNTIME_INTEGRATION.md). Compare the 480 × 300 composition and the water level at 0, 125, 225 and 250 g. Test rapid reversals, wet bloom, final drawdown, completion and offline reload. Review source and binary together. Never patch a binary or substitute a placeholder. If validation fails, retain the last verified export and investigate before release.
