# Stillwake

A static screen keep-awake page with selectable themes. No dependencies or build step. `PRODUCT.md` holds the product and design requirements (one detailed paragraph per theme), and `AGENTS.md` holds the theme performance rules. Read both before changing a theme.

## Running and checking

There is no build, test suite or linter.

```powershell
Get-ChildItem app.js, shared\*.js, themes\*.js | ForEach-Object { node --check $_.FullName }  # syntax check
python -m http.server 8000 --bind 127.0.0.1     # preview at http://localhost:8000
```

Verify changes in a browser. For automated checks with Playwright, set `localStorage['nosleep-theme']` before load to pick a theme, mock `navigator.wakeLock`, and click `#toggle` to enter the awake state.

## Constraints

- The page must work from `file://`, from GitHub Pages (root of `main`, served under `/stillwake/`) and, later, as a Chrome extension. Use relative paths, keep every script classic (not an ES module), and add no inline `<script>` or `on*=` attributes.
- No external requests, fonts or libraries. Nothing about the visitor is sent anywhere, and location is never saved or requested without an explicit click.

## Architecture

`app.js` is the core and names no theme. Each `themes/<name>.js` registers with `Stillwake.theme()` and has a matching `themes/<name>.css`; `shared/` holds the sky and wildlife. The contract is in `docs/adding-a-theme.md`. Stylesheets load as `styles.css`, `shared/`, `themes/`, then `states.css` last. The scripts drive the CSS through attributes on the document, so visibility and animation are mostly decided in CSS:

| State | Meaning |
|---|---|
| `html[data-theme]` | selected theme |
| `html[data-sky]`, `html[data-stars]` | the theme has a time-of-day sky, or night stars |
| `body.on` | a wake lock is actually held (not merely requested) |
| `body[data-motion="gentle"]` / `"still"` | Stillness setting |
| `body[data-show-*="false"]` | hidden elements, including `scenery` |
| `body.hidden-page` | tab not visible |

- `sync()` is the central resync: it updates the sky's stars, then calls every theme's `sync(state)`. State changes should end up there.
- `update()` runs every second: usage accounting, then `paintTime()`, which calls `sky.paint()` (writing `--h-*` custom properties on `body`, only for themes with a `sky`) and `sync()`.
- Time-based visuals must use `state.now` or `Stillwake.sky.shownTime()`, not `new Date()`, so the 24-hour sky preview works. Usage tracking stays on real time.
- The Quixote `layout()` returns early on other themes and observes only the theme, the `data-show-*` attributes and element sizes. Don't observe all `body` attributes, or it runs on each of those per-second style writes.
- Wallpaper export clones the DOM with computed styles into an SVG `foreignObject`. New text or controls must be added to its `excluded` selector list, and anything that depends on an external resource will not render.

## Conventions

- Persist settings through `readSetting()` and `saveSetting()`, which report storage failures. Keys keep the old `nosleep-` prefix so existing preferences and history survive.
- Report failures visibly and never imply the screen is protected unless a lock is held.
- Each theme's `copy.line` is placed inside a double-quoted PowerShell string by `MAKE_SCRIPT`.
- Adding a theme takes its two files in `themes/`, two tags in `index.html`, the theme lists in `README.md` and `PRODUCT.md`, and field notes in `docs/<name>.md` listed in `docs/README.md`. Follow `docs/adding-a-theme.md`.
- Field notes are written like a gallery description of an art installation: calm, sensory and plain, followed by the reasoning, tidbits and honest limits. Update them when a theme changes.
- The version appears in `#app-version` in `index.html` and in `PRODUCT.md`.
- Use Conventional Commits and `feature/`, `fix/` or `release/` branch names. Do not add Copilot co-author trailers.
