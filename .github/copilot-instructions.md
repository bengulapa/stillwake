# Stillwake

A static screen keep-awake page with selectable themes. No dependencies or build step. `PRODUCT.md` holds the product and design requirements (one detailed paragraph per theme), and `AGENTS.md` holds the theme performance rules. Read both before changing a theme.

## Running and checking

There is no build, test suite or linter.

```powershell
node --check app.js                             # syntax check
python -m http.server 8000 --bind 127.0.0.1     # preview at http://localhost:8000
```

Verify changes in a browser. For automated checks with Playwright, set `localStorage['nosleep-theme']` before load to pick a theme, mock `navigator.wakeLock`, and click `#toggle` to enter the awake state.

## Constraints

- The page must work from `file://`, from GitHub Pages (root of `main`, served under `/stillwake/`) and, later, as a Chrome extension. Use relative paths, keep `app.js` a classic script (not an ES module), and add no inline `<script>` or `on*=` attributes.
- No external requests, fonts or libraries. Nothing about the visitor is sent anywhere, and location is never saved or requested without an explicit click.

## Architecture

`app.js` is one IIFE. It drives `styles.css` through attributes on the document, so visibility and animation are mostly decided in CSS:

| State | Meaning |
|---|---|
| `html[data-theme]` | selected theme |
| `body.on` | a wake lock is actually held (not merely requested) |
| `body[data-motion="gentle"]` / `"still"` | Stillness setting |
| `body[data-show-*="false"]` | hidden elements, including `scenery` |
| `body.hidden-page` | tab not visible |

- `syncWildlife()` is the central resync, despite its name: it updates the Alto surfer, the Umwelt canvas, stars, koi and birds. State changes should end up there.
- `update()` runs every second: usage accounting, then `paintTime()` and `applySky()`, which write `--h-*` custom properties on `body` only for the hours, alto and umwelt themes (the ones whose skies read them).
- Time-based visuals must use `shownTime()`, not `new Date()`, so the 24-hour sky preview works. Usage tracking stays on real time.
- The Quixote `layout()` returns early on other themes and observes only the theme, the `data-show-*` attributes and element sizes. Don't observe all `body` attributes, or it runs on each of those per-second style writes.
- Wallpaper export clones the DOM with computed styles into an SVG `foreignObject`. New text or controls must be added to its `excluded` selector list, and anything that depends on an external resource will not render.

## Conventions

- Persist settings through `readSetting()` and `saveSetting()`, which report storage failures. Keys keep the old `nosleep-` prefix so existing preferences and history survive.
- Report failures visibly and never imply the screen is protected unless a lock is held.
- Scripts in `COPY_TEXT` share `MAKE_SCRIPT`. Each theme's message is placed inside a double-quoted PowerShell string.
- Adding a theme touches: the theme button, scenery element and `art-<name>` settings icon in `index.html`; `html[data-theme="<name>"]` rules in `styles.css`; the saved-theme allow list and `COPY_TEXT` in `app.js`; the theme lists in `README.md` and `PRODUCT.md`; and field notes in `docs/<name>.md`, listed in `docs/README.md`.
- Field notes are written like a gallery description of an art installation: calm, sensory and plain, followed by the reasoning, tidbits and honest limits. Update them when a theme changes.
- The version appears in `#app-version` in `index.html` and in `PRODUCT.md`.
- Use Conventional Commits and `feature/`, `fix/` or `release/` branch names. Do not add Copilot co-author trailers.
