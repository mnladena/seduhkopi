# Rive authoring in Git Bash

Prefer editable RML and the [official Rive CLI](https://rive.app/downloads) for new animations. The tested Windows CLI is 1.14.1. Git Bash should resolve rive from ~/.rive/bin. Check the current installation before considering an update.

```bash
type rive
rive --version
rive doctor
rive docs skeleton
rive docs state-machines
rive docs data
rive docs easing
```

Edit [scene.rml](../assets-source/rive/brewing/authoring/scene.rml) alongside rive.yaml. Keep the source under assets-source, outside public. Preserve the [bindings](RIVE_SPEC.md), [layer ownership](RIVE_STATE_MACHINE.md) and [keyframes](RIVE_ANIMATION_SPEC.md). Use the CLI schema for numeric property keys. Import new SVG art in a scratch directory. Every RML file in the project participates in the build.

From the repository root run `npm run rive:check`. This runs verification and prints the inspection JSON. Check that problems is empty. Run `npm run rive:preview` for a 480 × 300 PNG at frame 21 of a held pour with 125 g. The command writes brewing-preview.png at the root. Compare with [the reference](screenshots/phase4c-cli.png). Check a level kettle after release and no stream during pause.

```bash
rive assets-source/rive/brewing/authoring --data=paused=false --data=pouring=true --advance=3 --data=pouring=false --advance=20 --screenshot=brewing-preview.png
```

These local checks require no sign-in. Follow [the build guide](RIVE_BUILD_GUIDE.md) only when the editable asset changes. The historical [editor guide](RIVE_EDITOR_GUIDE.md) remains a reference for inspecting the rig.
