# DESIGN — VR Starter

Two surfaces, two rule sets (ADR-0012 D-9).

**Identity (2D chrome, round 2, 2026-12-11):** a headset bay. Graphite casing, infrared orange for actions
(the colour tracking LEDs show under a camera), lime focus ring. A visor logo (inline SVG, `aria-hidden`) sits
beside the title; the header carries a faint constellation of tracking LEDs; buttons are pills like a headset's
system menu; the 3D preview is framed by a dashed **guardian boundary** (`.stage::after`, `pointer-events: none`,
so clicks still reach the scene). From 1024 px the header is a side panel left of the scene and the controls sit
under the scene; phones keep the stacked order. Titles, buttons and labels use **Oxanium** (self-hosted from
`@fontsource-variable/oxanium`, OFL); body text stays `system-ui`. The 3D scene's own colours are unchanged.
Round 1 (indigo, cyan perspective grid, HUD corner brackets) was replaced because it read as a stock holodeck
with no logo.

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
| `--color-bg` | `#121417` | page background (graphite) |
| `--color-surface` | `#1b1e23` | header panel and control bar |
| `--color-text` | `#eef0f2` | body text (14.6:1 on surface, 16.2:1 on bg) |
| `--color-muted` | `#b3bac2` | secondary text (8.5:1 on surface; the LED dots behind it are faint decoration) |
| `--color-accent` | `#ff8a4c` | primary button fill, secondary button edge and text (7.2:1 on surface), logo, guardian line |
| `--color-accent-text` | `#121417` | text on the orange button (7.9:1) |
| `--color-accent-hover` | `#ffa673` | primary button hover |
| `--color-accent-active` | `#f07535` | primary button pressed |
| `--color-line` | `rgba(255,138,76,.32)` | header tracking-LED dots (decoration) |
| `--color-focus` | `#c6f432` | focus ring (13.0:1 on surface, 14.4:1 on bg) |
| `--color-error` | `#ff8a80` | error status text (7.3:1 on surface) |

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
