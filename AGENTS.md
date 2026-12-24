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
