# Adding a theme

A theme is two files with the same name, loaded by plain tags. The shared code never names a theme, so several themes can be built at the same time.

```text
themes/<name>.js    registers the theme and its markup
themes/<name>.css   its colours, scenery and settings icon
```

## Steps

1. Create `themes/<name>.js` and `themes/<name>.css`.
2. In `index.html`, add the `<link>` before `states.css` and the `<script>` after the other themes. Script order is the order of the theme buttons; the first is the default.
3. Write field notes in `docs/<name>.md`, list them in [the index](README.md), and add the theme to the lists in `README.md` and `PRODUCT.md`.

Those lines in `index.html` are the only shared code a new theme should need.

## The smallest theme

```js
Stillwake.theme('example', {
  catalog: {
    group: 'Living landscapes',
    brief: 'A short description of the scene and what makes it different.',
    colors: ['#111111', '#447755', '#eeeeee']
  },
  copy: {
    line: 'Still awake at $(Get-Date -Format T)',       // printed by the Windows script
    ok: 'Copied. Paste it into Windows PowerShell.',
    fail: 'Copying failed. Copy it by hand:',
    label: 'A leaf: open settings'
  },
  markup: {
    scene: '<div id="example-scene" class="scene" aria-hidden="true"></div>',
    art: '<svg class="art art-example" viewBox="0 0 64 44" aria-hidden="true"></svg>'
  }
});
```

```css
html[data-theme="example"] body { --ink: #eee; --muted: #bbb; --accent: #9c9; --bg2: #111; background: #111; }
html[data-theme="example"] #pebble .art-example { display: block; }
#example-scene { display: none; position: fixed; inset: 0; overflow: hidden; pointer-events: none; }
html[data-theme="example"] #example-scene { display: block; }
html[data-theme="example"] .orb i { display: none; }   /* only if the theme replaces the rings */
```

`line` is placed inside a double-quoted PowerShell string.

## Fields

Only `copy` is required.

| Field | Purpose |
|---|---|
| `catalog` | `{ group, brief, colors, featured? }`: gallery group, short description and representative color swatches; `featured: true` gives a distinctive full-width presentation |
| `indicator()` | optional short text beside the picker for the selected theme, such as Umwelt's current creature |
| `markup.scene` | scenery behind the page; give the root `class="scene"` so it can be hidden |
| `markup.orb` | art inside the circle, also marked `class="scene"` |
| `markup.art` | the settings button's icon, `class="art art-<name>"` |
| `markup.dialog` | an extra dialog; use `theme-dialog` and `theme-dialog-close` to match Settings |
| `sky` | `{ palette, tint?, layers?, finish? }` for a time-of-day sky (see `themes/hours.js`, `themes/alto.js`) |
| `stars` | `true` for twinkling stars at night |
| `setup()` | once, after every theme's markup is on the page |
| `ready()` | once, after the first theme is selected |
| `sync(state)` | on every state change and once a second, for **every** theme; check `state.active` |
| `settle()` | drop brief effects such as tap ripples |
| `leave()` | another theme was selected |
| `snapshot(full)` | redraw a canvas at full density for wallpaper export, then restore it |

`state` is `{ active, awake, hidden, gentle, scenery, now }`. Use `now`, not `new Date()`, so the 24-hour sky preview works.

## Shared helpers

| Helper | Use |
|---|---|
| `Stillwake.random(min, max)` | random number |
| `Stillwake.state(name)` | current `state` from your own event handlers |
| `Stillwake.sync()`, `Stillwake.refresh()` | resync, or repaint the time and sky too |
| `Stillwake.sessionMs()` | time awake this session |
| `Stillwake.isEmptySpace(target)` | whether a tap missed every control |
| `Stillwake.sky` | `shownTime()`, `isNight(date)` |
| `Stillwake.wildlife` | passing visitors, as in `themes/pond.js` and `themes/hours.js` |

## Rules

- Keep each theme's rules in its own stylesheet, scoped to `html[data-theme="<name>"]` or to its own ids and classes. Ids and `@keyframes` names are global, so prefix them.
- Classic scripts share one global scope, so wrap a script that declares variables in `(() => { ... })();`.
- Classic scripts and relative paths only, so the page still works from `file://` and as a Chrome extension. No inline scripts or `on*=` attributes, and nothing from another server.
- Follow the performance rules in `AGENTS.md`.
- A `body` attribute, not a theme list, drives Stillness, hidden pages and hidden scenery; `states.css` handles the common cases.
