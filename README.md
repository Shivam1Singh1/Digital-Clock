# Digital Clock

A digital clock showing hours, minutes and seconds alongside the full date, with two themes: a warm peach daytime scheme and a purple-and-silver night sky with an animated starfield.

Built as a dependency-free static site — three files, no build step, no package manager, no network calls.

---

## Features

| Feature | Detail |
|---|---|
| Live time | Hours, minutes and seconds, each with a unit label and a blinking separator |
| Full date line | Weekday, day, month and year, localised to the visitor's locale via `toLocaleDateString` |
| Day / night themes | Peach and burnt-orange by day, purple and silver by night; **Auto** follows the clock and flips at 06:00 / 18:00 without a reload |
| Starfield | 140 procedurally generated stars, each with its own size, brightness and twinkle timing; fades out in day mode |
| Moon and sun | A silver cratered moon at night, a warm sun by day, both with a soft glow |
| 12/24-hour toggle | Shows an AM/PM indicator in 12-hour mode |
| Persistent preferences | Hour format and theme mode are both remembered in `localStorage` |
| No startup flash | Neither `00:00:00` nor a wrong-theme fade is ever visible on load |
| Drift-free seconds | Each tick is re-aimed at the next whole second, so the display never slips out of step with the system clock |
| Responsive | Fluid typography via `clamp()`, verified from 320px to desktop; controls wrap on narrow screens |
| Reduced motion | Twinkle, blink and all theme transitions are disabled under `prefers-reduced-motion` |

---

## Technology stack

| Layer | Technology |
|---|---|
| Markup | HTML5 |
| Styling | CSS3 — custom properties, Flexbox, `clamp()`, `backdrop-filter`, `color-mix()`, keyframe animation |
| Logic | Vanilla JavaScript (ES2020+), no framework |
| Browser APIs | `Date`, `Intl` (via `toLocaleDateString`), `localStorage`, `setTimeout`, `requestAnimationFrame` |
| Build tooling | None — static files, zero dependencies |

---

## Project structure

```
Digital-Clock/
├── index.html    Backdrop, clock panel, date line, controls
├── index.css     Theme tokens, starfield, fluid type, accent shapes
├── index.js      Starfield generation, theme resolution, painting, tick
├── .gitignore
└── README.md
```

The three source files sit at the repository root so the project can be served directly by GitHub Pages with no configuration.

---

## Running the application

No build or install step. Open the file directly:

```bash
start index.html          # Windows
open index.html           # macOS
xdg-open index.html       # Linux
```

Or serve the folder with any static server:

```bash
npx serve .
```

A static server is only needed if you want an `http://` origin — `localStorage` is partitioned per origin, and some browsers restrict it on `file://`. The clock itself runs fine either way; without storage the preferences simply do not persist.

---

## Themes

The theme button cycles **Auto → Day → Night → Auto**, so a manual override is always reversible back to following the clock.

| Mode | Behaviour |
|---|---|
| `auto` | Day between 06:00 and 17:59, night otherwise. Re-evaluated every tick, so it flips by itself at the boundary. |
| `day` | Forced day, regardless of the time |
| `night` | Forced night, regardless of the time |

Every colour is a CSS custom property on `:root`. The night palette is the default and `[data-theme="day"]` overrides the same token names, so no rule below the token blocks needs to know which theme is active.

### Avoiding the boot flash

The document ships as `data-theme="night"`, but the real theme is only known once JavaScript reads the clock. Loading the page at midday would therefore paint the night theme and visibly fade to light.

`<html>` also ships with a `data-booting` attribute that suppresses every transition. `index.js` removes it inside `requestAnimationFrame` once the correct theme is applied — so the boot correction is instant, while every later theme change still fades.

---

## How it works

### Painting

`paint()` reads the current `Date` and writes the hours, minutes, seconds and date into the DOM via `textContent`. In 12-hour mode the hour is converted with `hours % 12 || 12` — the `|| 12` is what turns midnight (`0`) into `12` — and the AM/PM element is revealed. It also calls `applyTheme()`, which only touches the DOM when the resolved theme actually changes, so the CSS transition is not restarted every second.

`applyFormat()` runs once on startup, so the correct time is on screen immediately.

### Self-correcting tick

```js
function scheduleTick() {
    const delay = 1000 - (Date.now() % 1000);
    setTimeout(() => { paint(); scheduleTick(); }, delay);
}
```

Rather than firing every 1000 ms — which accumulates drift and eventually skips or repeats a second — each tick is scheduled to land on the **next whole second**. Any lateness in one tick is absorbed by the next delay.

### Starfield

Stars are generated in `buildStars()` rather than hand-written in CSS, so each one gets its own size, position, brightness floor and ceiling, twinkle duration and delay, passed to CSS as custom properties. Roughly one star in eight is noticeably larger and carries a glow, which stops the field reading as evenly-sprayed noise.

They live in a `position: fixed`, `pointer-events: none` layer marked `aria-hidden`, so they cost nothing in layout or accessibility terms.

### Preference storage

`localStorage` throws in private modes and when the quota is full, so every access goes through the `readStored` / `writeStored` helpers. The clock keeps running without storage; the preferences simply do not persist. The stored theme value is also validated against the known modes, to guard against a hand-edited entry.

| Key | Values |
|---|---|
| `clock.hour12` | `"true"` / `"false"` |
| `clock.theme` | `"auto"` / `"day"` / `"night"` |

### Stacking order

The two accent shapes behind the clock — a purple square and silver circle at night, orange and amber by day — are `::before` / `::after` pseudo-elements on `.container` at `z-index: -1`. `.container` sets `isolation: isolate` to become a stacking context — without it, negative-`z-index` children escape to the root stacking context and paint *beneath* the page background, which hides them entirely. The `backdrop-filter` on `.clock` is what makes them glow through the frosted panel.

---

## Configuration

All in `index.js`:

| Constant | Value | Purpose |
|---|---|---|
| `FORMAT_KEY` | `clock.hour12` | Storage key for the hour format |
| `THEME_KEY` | `clock.theme` | Storage key for the theme mode |
| `DAY_STARTS_AT` | `6` | First hour counted as daylight |
| `DAY_ENDS_AT` | `18` | First hour counted as night |
| `STAR_COUNT` | `140` | Number of stars generated |

Theme colours are CSS custom properties in `index.css` — `--accent`, `--text`, `--muted`, `--bg-1..3`, `--panel`, `--panel-border`, `--panel-shadow`, `--shape-a` / `--shape-b`, `--orb-face`, `--orb-glow`, `--orb-crater`, `--stars-opacity`, `--vignette`. Edit the `:root` block for night and the `:root[data-theme="day"]` block for day. Both blocks define exactly the same token names, so no rule below them needs to know which theme is active.

The date format follows the browser's locale. To pin it, pass an explicit locale as the first argument to `toLocaleDateString` in `paint()`.

---

## Accessibility

- The time block carries `role="timer"` with an `aria-label`, so assistive technology identifies it without announcing every second.
- The backdrop (stars, moon/sun) is `aria-hidden` and `pointer-events: none`.
- Neither button carries `aria-pressed` — both have self-describing labels that change with state. Per WAI-ARIA guidance a toggle should use one or the other, not both.
- Body text clears WCAG AA comfortably in both themes — measured 10.4:1 on the day panel (`#5a3310` on near-white) and above 12:1 on the night panel (`#f4f2fb` on deep purple).
- `:focus-visible` renders a visible outline on both buttons in the current theme's accent colour.
- `prefers-reduced-motion: reduce` disables the star twinkle, the separator blink and every theme transition.

---

## Browser support

Any current version of Chrome, Edge, Firefox or Safari. Requires CSS custom properties, `clamp()`, `isolation`, `color-mix()` and `backdrop-filter`. Where `backdrop-filter` is unsupported the panel falls back to a flat translucent fill and stays legible.
