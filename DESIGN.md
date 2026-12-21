# Design

One layout, two worlds. Every color, face and radius comes from the theme block at the top of `src/styles/global.css`; components never hard-code them.

## Techno (default)

A dark room at night: black, smoke grey, and the violet of the lily under UV light. Square corners (3px), wide uppercase display type.

| Token | Value | Use |
|---|---|---|
| `--bg` | `#070707` | Page |
| `--bg-raised` | `#111111` | Product stages, summary panels |
| `--ink` | `#eeeeea` | Text, outlines |
| `--ink-muted` | `#a3a39d` | Secondary text (≈8:1 on `--bg`) |
| `--line` | `#2a2a2a` | Hairlines |
| `--accent` | `#b2a6ff` | Primary buttons, focus, badges |
| `--liquid` | `#e0b54a` | Extract in device drawings |

Display: **Anybody** at 132% width, 760 weight, uppercase. The smoke wordmark uses it at ultra-expanded, 850.

## Nature

The pond in daylight: a ground of petal violet, pond-green ink, pollen gold. Pill buttons and soft 14–28px corners.

| Token | Value |
|---|---|
| `--bg` | `#ddd7f6` |
| `--bg-raised` | `#ebe8fc` |
| `--ink` | `#10261b` |
| `--ink-muted` | `#3b4e44` (≈6:1 on `--bg`) |
| `--line` | `#b5acdf` |
| `--accent` | `#10261b` (buttons are ink) |
| `--liquid` | `#e2a81c` |

Display: **Bricolage Grotesque**, 700, sentence case, tight tracking. The smoke becomes mist over Russ's lily photo.

## Shared

- Body: **Schibsted Grotesk**. Data (prices, specs, measurements only): **Martian Mono** at 87.5% width.
- Easing: `cubic-bezier(0.23, 1, 0.32, 1)` for everything that enters or responds.
- Spacing: `--gutter` clamp(1.25rem, 4vw, 2.75rem); sections clamp(4.5rem, 11vw, 9rem).
- Motion: one authored moment, the smoke intro (2.6s reveal after the age gate). Buttons press to 0.97. Reduced motion: the smoke renders one still frame and the rest of the transitions drop to zero.
- Icons: one 24px grid, 1.5 stroke, in `src/components/Icon.astro`.
- Products are drawn to a shared scale in `src/components/Device.astro`, so a cartridge stands shorter than a disposable.
