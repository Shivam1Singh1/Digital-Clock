# Digital Clock

## Application Overview

A single-page digital clock showing local system time as hours, minutes and
seconds, with the full date beneath it. The clock sits on an animated starfield
and carries two palettes — a bright day theme and a purple-and-silver night
theme — selected automatically by the time of day or pinned manually.

Everything runs in the browser with no backend, no build step and no third-party
code.

## Key Features

- **Live time** in hours, minutes and seconds, each unit labelled, painted
  immediately on load so there is no `00:00:00` flash.
- **Full date line** formatted to the visitor's locale (weekday, day, month,
  year).
- **12/24-hour switch** with an AM/PM indicator that appears only in 12-hour
  mode. The choice persists in `localStorage`.
- **Three-way theme control** cycling Auto → Day → Night. In Auto the theme
  follows the clock (day from 06:00, night from 18:00) and the button reports
  which one is currently in effect. The choice persists.
- **Generated starfield** — 140 stars with randomised position, size, twinkle
  duration, delay and opacity range, with a glow applied to the largest ones.
- **Drift-free ticking** — each timeout is re-aimed at the next whole second, so
  the display never slips behind.
- **No flash of the wrong theme** — transitions are suppressed until the stored
  theme has been applied on first paint.
- **Resilient storage access** — every `localStorage` read and write is guarded,
  so the clock still works in private-browsing modes where storage throws, and a
  hand-edited theme value falls back to Auto.

## Technology Stack

| Layer | Technology |
|---|---|
| Markup | HTML5 |
| Styling | CSS3 — custom properties, keyframe animations, attribute selectors, `clamp()` |
| Logic | Vanilla JavaScript (ES2020+), strict mode |
| Browser APIs | `Date`, `Intl` (via `toLocaleDateString`), `localStorage`, `requestAnimationFrame`, `DocumentFragment` |
| Dependencies | None |
| Build tooling | None |

## Technical Implementation

**Tick scheduling.** Rather than a flat `setInterval(fn, 1000)`, which
accumulates the handler's own run time as drift, `scheduleTick()` computes
`1000 - (Date.now() % 1000)` and re-aims each timeout at the next whole second.
The first paint happens synchronously at startup, before the first timeout is
armed.

**Theme resolution.** Theme state is a single mode string — `auto`, `day` or
`night` — read from storage and validated against a known list so a corrupt
value cannot put the app into an unknown state. `resolveTheme()` maps that mode
plus the current hour onto a concrete theme, and `applyTheme()` stamps it as a
`data-theme` attribute on `<html>`; the stylesheet maps that attribute onto the
custom properties everything else reads. Because `applyTheme()` is called from
every paint, an Auto-mode clock turns over by itself at the 06:00 and 18:00
boundaries with no reload. The attribute is only written when it actually
changes.

**Boot without a flash.** The document ships with `data-booting` on `<html>`,
which the stylesheet uses to suppress colour transitions. The attribute is
removed inside a `requestAnimationFrame` callback, after the stored theme has
been applied, so the correct palette is present on first paint and only
subsequent theme changes animate.

**Starfield generation.** Stars are built once into a `DocumentFragment` and
appended in a single DOM operation rather than 140 individual inserts. Each star
receives randomised geometry plus four CSS custom properties driving its twinkle
animation, which keeps the animation itself declarative in the stylesheet. Size
is drawn from a weighted distribution so roughly one star in eight is a larger,
glowing one.

**12-hour conversion.** Hours are mapped with `hours % 12 || 12`, which turns 0
into 12 and 13 into 1 in one expression, and the meridiem element is toggled
with the `hidden` property rather than being rebuilt.

## Installation & Execution

No dependencies and no build. Open the file directly, or serve the directory.

```bash
# Open directly
start index.html                 # Windows
open index.html                  # macOS
xdg-open index.html              # Linux
```

```bash
# Or serve it
npx serve .                      # http://localhost:3000
python3 -m http.server 8000      # http://localhost:8000
```

To deploy, publish the directory as a static site; no configuration is needed.
