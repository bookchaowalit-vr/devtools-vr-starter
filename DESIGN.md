# DESIGN — VR Starter

Two surfaces, two rule sets (ADR-0012 D-9).

**Identity (2D chrome, 2026-12-11):** a holodeck console — deep indigo bars, cyan linework, a cyan
perspective floor grid fading into the header, and headset-HUD corner brackets framing the 3D preview
(`.stage::after`, drawn over the canvas with `pointer-events: none`, so clicks still reach the scene).
Titles, buttons and labels use **Oxanium** (self-hosted from `@fontsource-variable/oxanium`, OFL, bundled
by Vite, no third-party request); body text stays `system-ui`. Square HUD-plate buttons. The 3D scene's
own colours are unchanged.

The not-found page (`public/404.html`) is served without the bundle, so it repeats these colours and brackets
and loads its own copy of the Oxanium file from `public/fonts/`. Change both together.

## 2D shell (landing bar, Enter VR button, status line)

Follows the ADR-0007 design floor: `lang` set, visible focus ring
(`--color-focus`), 44 px minimum targets, text contrast ≥ 4.5:1 on the dark
surface, `prefers-reduced-motion` honoured, 16 px side gutter, no horizontal scroll at
375 px.

- **Language and font:** the page is English (`lang="en"`), so the stack is
  `system-ui, "Noto Sans", sans-serif` for body text and Oxanium (`--font-hud`) for
  the title, buttons and labels. Noto Sans Thai is not listed because it
  is not loaded; if Thai copy is added, self-host Noto Sans Thai and keep
  `line-height` ≥ 1.6.
- **Consent banner:** checked 2026-11-19, not needed. The page sets no cookies
  and runs no analytics or third-party scripts (runtime dependencies are only
  `three`, `iwer` and the self-hosted Oxanium font files, which Vite bundles). The comfort settings live in `localStorage` on the
  device and never leave it. Add a banner before adding any analytics.
- **No dead ends:** when Enter VR is disabled, the page offers "Try the
  emulated headset" (`?emulate=quest3`, labelled as emulated) and "Copy link
  for Quest". It never claims real VR works on a device that has none.
- **Errors** use `--color-error` (`#ff8a80`) with a warning glyph and tell the
  user what to do next; raw runtime messages go to the console only.
- **Keyboard:** the 3D preview canvas is focusable; arrow keys look around.
- **Comfort settings** (snap 30/45/90°, vignette, seated) sit in a collapsed
  `<details>` in the footer, are saved in `localStorage` (guarded by
  try/catch) and feed `setComfort` before a session starts.

| Token | Value | Use |
|---|---|---|
| `--color-bg` | `#0d0b2a` | page background (deep indigo) |
| `--color-surface` | `#17134a` | header and control bar |
| `--color-text` | `#eef0ff` | body text (15.1:1 on surface, 16.9:1 on bg) |
| `--color-muted` | `#bcc2f0` | secondary text (9.9:1 on surface; ≥ 4.7:1 even where two grid lines cross behind it) |
| `--color-accent` | `#5ce1f0` | primary button fill, secondary button edge and text (11.0:1 on surface), HUD brackets |
| `--color-accent-text` | `#0a0826` | text on the cyan button (12.5:1) |
| `--color-accent-hover` | `#8ef2fb` | primary button hover |
| `--color-accent-active` | `#3cc7d8` | primary button pressed |
| `--color-line` | `rgba(92,225,240,.16)` | header perspective grid (decoration, kept faint because text crosses it) |
| `--color-focus` | `#f2a541` | focus ring (8.3:1 on surface, 9.3:1 on bg) |
| `--color-error` | `#ff8a80` | error status text (7.5:1 on surface) |

World-space colours are set in `scene.ts`/`layout.ts` and were not changed by the 2D restyle (scene
background `#10141c`, teleport marker and rings `#7fd1ff`, the cube `#f2a541`).

## Immersive session

Covered by the vr-developer comfort checklist
(architecture-docs `templates/positions/vr-developer/xr-interaction-and-comfort-test.md`),
not by the ADR-0007 checker:

- 1 unit = 1 m; floor at y = 0 in `local-floor`
- Teleport and snap turn (45° default; 30° or 90° from the comfort settings); smooth locomotion off; vignette on
- The camera never moves without user input; teleports and session changes fade (150 ms)
- Grabbable objects within reach (~1 m height, 2 m ahead at session start)
- World-space colours reuse the shell tokens so the two surfaces read as one product
