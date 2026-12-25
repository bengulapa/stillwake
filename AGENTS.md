# Stillwake agent notes

Product and design context is in `PRODUCT.md`.

## Theme performance

Stillwake is left open for hours, so every theme, existing and new, must cost very little while it runs.

- Animate only `transform` and `opacity`, on whole HTML elements. Give a moving SVG part its own wrapper element and `<svg>`, as the Quixote sails and Sea swells do.
- Do not animate SVG children, `filter`, `translate`, colours or custom properties: each one redraws on the main thread every frame, even with `steps()`. To change colour, fade a second layer in over the first.
- Do not run per-frame scripts. Use CSS or Web Animations, as the Alto surfer does.
- Where a canvas is unavoidable, as in Umwelt, cap it at about 2.1 million pixels and 24 frames a second (about 12 at rest), and reuse costly art. Only wallpaper export uses full density.
- Stop motion in Stillness, on hidden pages, on other themes and when scenery is hidden.

Before finishing a theme change, measure it while awake at 1440 x 900 with 4x CPU throttling (Chrome DevTools). Non-canvas themes should keep the main thread under about 5% busy.

## Checks and new themes

Run `scripts\check.ps1` for the syntax and whitespace checks. The `new-stillwake-theme` skill in `.github/skills/` holds the checklist for adding a theme.

## Measuring a theme in a browser

Quickest: `cd scripts; npm install` once, then `node measure-theme.mjs <theme> [--shots]`. It uses the installed Chrome or Edge and checks rest, awake, Stillness, hidden scenery, a hidden page, a theme switch and CPU at 4x throttle. It is development-only: Pages serves the site unchanged and `node_modules` is ignored. The manual recipe follows for anything it does not cover.

Test from `file:///C:/dev/study/stillwake/index.html`; `python -m http.server` is unreliable in the background here. With Playwright (`browser_run_code_unsafe`):

- Before load, `addInitScript` to call `localStorage.clear()`, set `localStorage['nosleep-theme']` to the theme name, and mock `navigator.wakeLock` (`request` resolving to an object with `release` and `addEventListener`). Clear storage each run, or a saved Stillness setting silently stops all motion.
- Set the viewport to 1440 x 900, click `#toggle` to go awake, then wait a few seconds. `#motion` toggles Stillness; `#pebble` then `[data-display="scenery"]` toggles scenery.
- Count running animations with `document.getAnimations().filter(a => a.playState === 'running').length`. It should be 0 in Stillness, with scenery hidden, on a hidden page (redefine `document.visibilityState` and dispatch `visibilitychange`) and after switching themes.
- CPU: open a CDP session, call `Performance.enable` and `Emulation.setCPUThrottlingRate` with rate 4, then read the `TaskDuration` metric from `Performance.getMetrics` before and after a 5 second wait. Busy percent is the difference divided by the seconds. Keep it under about 5%.
- Wallpaper export: click `#save-wallpaper`, capture the download and view the PNG.
- Text edits to CRLF files with PowerShell `.Replace("`n", ...)` silently do nothing; use the edit tool or match single lines.