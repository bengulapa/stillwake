---
name: new-stillwake-theme
description: Add a new theme to Stillwake. Use when the user asks for a new theme, scene or artwork for this repo, giving only the art direction. Carries the integration checklist, performance rules, art self-review, validation and git conventions so the prompt does not have to.
---

# Add a Stillwake theme

The user supplies the name, label and art direction. Everything else is here.

## Read first

1. `C:\dev\study\AGENTS.md`, then `AGENTS.md`, `PRODUCT.md` and `docs/adding-a-theme.md`.
2. The closest existing theme in `themes/` (`lookout`, `fog` or `windmill` are good patterns) and its `docs/<name>.md`.

`app.js` names no theme; do not edit it unless the brief needs a shared mechanism.

## Build

- Files: `themes/<name>.js` (registers with `Stillwake.theme()`), `themes/<name>.css`, `docs/<name>.md`.
- `index.html`: the `<link>` before `states.css`, the `<script>` after the other themes.
- Lists: `README.md` and `PRODUCT.md` (one detailed paragraph), `docs/README.md`.
- Bump the minor version in `#app-version` and `PRODUCT.md`.
- `copy.line` goes inside a double-quoted PowerShell string: no quotes or stray `$`. Add `markup.art` for the settings icon.
- Inline SVG, shapes and gradients only. No raster images, external requests, fonts or libraries. Classic scripts, relative paths, `file://` must work.
- States: resting is muted; `body.on` fades a second layer in with opacity (never animate colour). Never imply the screen is protected unless `body.on`.
- Motion: only `transform` and `opacity` on whole HTML elements, each moving SVG part in its own wrapper and `<svg>`. No per-frame JS. Declare `animation` before the `animation-play-state: paused` gate; run only under `html[data-theme="<name>"] body.on[data-motion="gentle"]:not(.hidden-page):not([data-show-scenery="false"])`.
- Docs: gallery-description voice (calm, sensory, plain), then reasoning, tidbits and honest limits, including that the scene is an original SVG evocation and naming any inspiration honestly.

## Art self-review before showing the user

Past critiques were about the same things, so check them first:

- **Variety:** no repeated copy-pasted shapes (boats, trees, trunks). Vary size, pose, spacing and colour from a fixed sequence.
- **Connection:** things touch what they rest on (posts reach their footings, figures sit on the ground, no floating or pasted-on parts).
- **Edges:** no hard cuts at the viewport or between layers; check a wide and a phone-sized view.
- **Awake payoff:** list what visibly moves or changes while awake. If it only drifts, add one special element.
- **Clock contrast:** the clock, buttons and footer must read on the scene.
- Compare screenshots with any supplied reference before reporting.

## Validate

Run `scripts\check.ps1` for the syntax and whitespace checks. Then run `node scripts\measure-theme.mjs <name> --shots` (after `npm install` in `scripts/` once) for the state, motion and CPU checks, and follow the "Measuring a theme in a browser" recipe in `AGENTS.md`: rest and awake, gentle and still motion, scenery hidden, hidden page, theme switch, wallpaper export, and CPU at 1440 x 900 with 4x throttle (under about 5%). Report the number.

## Git

Use a `feature/<name>-theme` branch from clean `main` and Conventional Commits (`feat: add the <name> theme`). No Copilot co-author trailer. Push and PR only when asked, using the `gh` recipe in the shared `AGENTS.md`.
