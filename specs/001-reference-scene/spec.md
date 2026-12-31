# Reference scene: acceptance criteria

Written on 2026-12-31 from the code and its tests. It records what the starter does today; it adds no requirement.

| # | Acceptance criterion | Proof |
|---|---|---|
| AC-01 | Given a browser without a headset, when the page opens, then the 3D preview shows and the page says VR is unavailable, with the reason when the browser tells it (no secure page, no WebXR, or not supported on this device) | `e2e/smoke.spec.ts` "inline preview renders and explains why VR is unavailable"; `src/xr-support.test.ts` |
| AC-02 | Given the preview, when an object is clicked, then it is picked up, and a second click drops it | `e2e/smoke.spec.ts` "a click on the ... picks it up and a second click drops it" |
| AC-03 | Given nothing is held, when a valid floor point is clicked (the rings mark some), then the player moves there; walls, steep slopes and points out of range are refused | `e2e/smoke.spec.ts` "a click on a teleport ring moves the player there"; `src/comfort.test.ts` "isValidTeleportTarget" |
| AC-04 | Given a thumbstick push past the threshold (0.7), when it is held, then the view turns once and not again until the stick returns near centre | `src/comfort.test.ts` "snapTurn" |
| AC-05 | Given a comfort choice, when the page reloads, then the choice is kept if the browser could save it; each damaged field falls back to its default | `e2e/smoke.spec.ts` "comfort settings persist across reloads"; `src/comfort-settings.test.ts` |
| AC-06 | Given the emulated Quest 3, when Enter VR is used, then an immersive session starts and can be left again | `e2e/smoke.spec.ts` "emulated Quest 3 enters and exits an immersive session" |
| AC-07 | Given a phone whose main pointer is touch (checked with a Pixel 7 profile), when the page opens, then the help speaks of dragging with a finger | `e2e/smoke.spec.ts` "the preview says to drag with a finger" |
| AC-08 | Given a production build, when it is served, then `/release.json` lists the files served, and the commit when the release build was given one | `e2e/smoke.spec.ts` "the release manifest identifies the files served by the production build" |

## Not covered

- No check runs on a real headset. Try grab, teleport and snap turn on a Quest before a product is built from this scene.
- Grabbing with the controllers is not tested; AC-02 uses the preview.
