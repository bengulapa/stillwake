# Stillwake

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People who want a browser-based way to keep their screen awake during long-running activities. The product is not restricted to one remote environment or a single user's setup.

Specific audience segments and distribution plans remain undecided.

## Product Purpose

Provide a browser-based keep-awake experience inspired by nosleep.page, with a current-time display and a calm, minimally distracting atmosphere.

The reference is nosleep.page. Its effectiveness has been reported by the user, but compatibility across browsers and operating systems has not been independently verified.

## Operating Context

The page is a static web page with no build step or external dependencies (the local, adapted third-party scripts are described under Shan shui and Changjuan below), published with GitHub Pages at https://bengulapa.github.io/stillwake/ from the root of `main`. Real keep-awake effectiveness must be evaluated in the browser and operating system where it is used.

On Windows, a separate PowerShell terminal can run the optional script copied from the page. That script is independent of the browser and Copilot app; it is not a cross-platform capability.

## Capabilities and Constraints

- Request a screen wake lock through `navigator.wakeLock.request('screen')`.
- Unsupported Screen Wake Lock environments receive an explicit error. The unverified video fallback has been removed rather than claiming playback guarantees protection.
- Browser visibility, permissions, power conditions and organization policies can affect wake-lock behavior. No policy override is guaranteed.
- Display local current time and date, acquired session time, and locally stored daily and weekly usage totals. Split acquired intervals at local midnight and save periodically; storage failures do not prevent stopping.
- Preserve selectable pond, zen, moon, hours, alto, sea, quixote, umwelt, makahiya, satoyama, zhuangzi, windmill, impression, lookout, fog, early autumn, shanshui and changjuan themes and remember the selection locally.
- Keep one to four locally remembered pinned themes in the footer. A palette icon opens the full catalog, grouped by atmosphere with representative color swatches and short scene descriptions. Pin buttons disable adding at four and removing the last pin. When the selected theme is not pinned, show it in the footer after the pins, italic with a dashed underline, only while it is selected; it is not saved as a pin and does not count toward the four. Present Umwelt separately as a featured creature's-eye experience, not a paid tier; retain its current-creature indicator beside the picker.
- Open a floating settings popup through theme-specific objects: a rock for pond, a singing bowl for zen, a star for moon, an hourglass for hours, a dune for alto, a seashell for sea, a windmill for quixote, a lens for umwelt, a little makahiya plant for makahiya, a thatched farmhouse for satoyama, a red seal for zhuangzi, a small inked mill for windmill, a small sunrise for impression, a lookout hut for lookout, a tall tree trunk for fog, a dragonfly for early autumn two small peaks for shanshui and a small scroll for changjuan. Place the PowerShell keep-alive script copy action and manual-copy fallback inside settings. Keep keyboard focus inside while open; Close, Escape or clicking outside dismisses it and returns focus to the object.
- Give the copied script playful, theme-specific console messages.
- Provide an inline, keyboard-accessible manual-copy area when clipboard access fails. The theme-specific copy paths have passed isolated tests; actual platform clipboard permissions remain environment-dependent.
- Do not require installation to use the standalone page.
- Every theme, existing and new, must stay light enough to leave running on a modest machine; the rules are in `AGENTS.md`.
- Provide remembered settings to hide help text, session counter, usage totals, date and scenery/effects independently. Keep essential controls and error messages available; hiding counters must not stop tracking.
- Allow the Save wallpaper button to be hidden through a remembered display setting. Wallpaper filenames include the real local capture timestamp (date, time and milliseconds), independent of the sky preview.
- Show the app version in About Stillwake within settings. The current version is 1.18.0, maintained in `index.html`.
- Provide an accessible Save wallpaper camera icon in the top-right corner: locally export a PNG at the current viewport size and display pixel density, preserving the scene's current colors, visible artwork and animation poses, but excluding all text, dates, clocks, controls and the popup. Respect hidden scenery, require no capture permission or upload, and report export failures visibly without changing wake-lock or display settings.

## Brand Commitments

Confirmed: calm, zen-like, playful in small details, and not distracting. Preserve the color change between rest and awake states.

Confirmed: pond is still at rest and has continuous, subtle, organic ripples while awake when motion is enabled. Retain the previous zen design as an alternative theme.

Clicking or tapping non-control areas in pond adds a short-lived ripple and a small koi at that location, including at rest. The fish drifts gently for seven seconds. Each new tap replaces the previous fish and any passing koi to prevent collisions; automatic visits wait while a tap koi is visible. Stillness uses a brief static ring and fish instead of motion. Effects are bounded, respect hidden scenery, and are cleared on theme changes or when the page is hidden.

Confirmed: moon is a dim, quiet night scene at rest, with warm readable text. An acquired wake lock brings soft honey-yellow moonlight and slow, low-contrast drifting clouds when motion is enabled. The lit shape is today's lunar phase, calculated offline from the device date (never location or the preview hour), drawn northern-hemisphere style, with faint earthshine and an accessible phase name. Avoid a cold blue cast or neon UI glow. Clouds stay behind controls; stillness pauses their drift independently of the wake lock.

Hours theme: colors follow the local time of day, and its settings object is an hourglass that turns over when clicked. The user rejected an earlier chat-bubble design.

Morning transitions from soft amber at sunrise into honey-gold light, then eases into the established blue daytime sky by 9 AM. Keep the warmth gentle rather than bright or distracting.

Hours, Alto and Umwelt preview easter egg: clicking the sun or moon plays a full 24 hours in 48 seconds, then returns to real time. Clicking again or changing theme ends it early. Session time and stats stay on real time.

Passing wildlife: while awake with motion enabled, smaller koi vary in size (32–54px), muted colors and markings. Allow only one koi at a time to prevent collisions; choose lanes with clearance from text and controls, and skip visits when space is too tight. Use continuous headings, slow tail strokes, and smooth fading. Wait 18–32 seconds before the first wildlife visit, then 75–110 seconds between koi visits and 80–140 seconds between bird flocks. Small flocks cross the hours sky only during the day. At night, a sparse field of softly twinkling stars replaces the birds, fading in between 7 and 8 PM and out between 5 and 6 AM. They stay low-contrast, behind text and controls, and are absent at rest, in stillness and on hidden pages.

Hours colors ease continuously between palette stops with second-level precision, including during the preview. Hills fade through neutral when the readable text color changes, avoiding a sudden change in the landscape.

Hours text prefers warm charcoal or ivory when normal-text contrast is at least 4.5:1 across the sky and glow colors; otherwise use black or white. Other themes retain their established cool pond text and warm zen/moon text. Dusk uses a close copper palette to preserve readable text through the light-to-dark transition.

Decorative motion is independently controllable and remembered locally. By default, respect the system's reduced-motion preference; an explicit opt-in enables gentle motion. A static ring and the actual acquired-state color change preserve feedback without animation.

Alto is an original desert theme inspired by the atmosphere of Alto's Odyssey, not a reproduction of its artwork. Layer asymmetric wind-cut dunes, unequal crests, steep slip faces and distant sandstone silhouettes below an open sky. Follow local time through golden sunrise, dusty blue and sand daylight, warm sunset, plum dusk and indigo night. A small sand surfer is an acquired-state cue: it follows the foreground ridge slowly while a wake lock is held and motion is enabled, freezes in place in Stillness, and disappears at rest or when scenery is hidden. Pause its motion on hidden pages. Omit the surfer on windows at most 740px high so it cannot cross the help text or counters; keep the awake button's acquired-state feedback. Faint stars may twinkle at night while awake with motion enabled. The dune-shaped settings button provides the same controls, About and a desert-themed PowerShell copy action. Hiding scenery removes the landscape without stopping time or tracking. Include dune colors in the readable-ink calculation; dune depth recedes through twilight.

Sea uses a restrained seaglass palette and three seamless water layers. A calm ripple moves at rest when motion is enabled; an acquired wake lock smoothly increases the swell over six seconds. Stillness, hidden pages, other themes and hidden scenery pause the waves. Keep the wake-lock controls independent of the animation.

Quixote is wide, gentle green hills, varied slightly on each load, with windmills on the left, clear of the central controls. On a two-minute loop one windmill is joined by others one at a time, then returns to one. Wider screens show more swells at the same size and more windmills, from three up to eight; hills stay gentle, never pointed, and always below the central circle. New windmills emerge slowly out of a soft bank of fog, which drifts only when gentle motion is on. The hills slowly fade between green and golden on a two-minute loop, including at rest and in Stillness because nothing moves; reloading or reselecting the theme starts at green. The lattice sails rotate around their fixed hubs only while a wake lock is held, motion is enabled and scenery is visible. Resting and Stillness pause the sails in place; hidden pages and other themes also pause them.

Umwelt is a generative creature's-eye world inspired by xkcd 1037, not a map or weather report. The browser picks the creature (Chromium bee, Firefox pit viper, Safari bat, Edge octopus, other tick), the OS its hue, local time the sky and bee dance angle, weekday the tempo, time zone the current, location the palette shift, window size the population and display type the scale. Pointer and taps draw creature-specific responses, waking quickens it and time on the tab grows it. An eye button opens a hidden note that explains the inputs, lets visitors borrow other creatures' senses for the tab, and holds the location controls. Read only broad browser/OS/display hints, not hardware identifiers, model details or fingerprinting APIs. Never use IP lookup, external APIs or automatic location prompts. Request location only from the explicit button in the eye's note; round latitude to 5-degree and longitude to 15-degree buckets immediately and retain only these in memory for the tab. Never save or send environment/location details. Provide cancel, forget, denial, invalid-location and unavailable-browser states. Ignore late responses after cancellation or theme change; reload clears location. Stillness and hidden scenery pause creature motion independently of the wake lock. Keep it light on modest machines: cap the canvas near 1080p (wallpaper export alone uses full density), draw at most 24 frames a second and about 12 at rest, and reuse costly art. Keep contrast-aware ink and the sky preview.

Makahiya is a garden of *Mimosa pudica* at dusk, seen from above and covering the whole page. Plants must read as rooted and alive: a few long thorned runners cross the soil (keep stems sparse), every leaf and flower stalk joins them, and leaves are organic and varied, never identical copies. While awake a gentle breeze crosses the garden and sways leaves and flowers; at rest they are still. Leaflets fold smoothly, one after another, where the pointer brushes them; clicking or tapping near a leaf droops it and ripples the fold to its neighbours; all reopen after a few seconds. Clicking or tapping a flower blows its filaments away, and it regrows. Flowers open while awake and are drawn in at rest; keep them clear of the central circle. Stillness stops the breeze and the flying filaments but keeps folding, instantly. Controls never trigger the plants.

Satoyama is a spring morning in a hill village, painted in the manner of Nihonga on aged silk, as an original inline SVG composition rather than a copy of any painting. From back to front: a faint mountain and a dark cedar stand in mist; a green hill with two large kayabuki (thatched) farmhouses among white and red plum blossom; banks of mist; a sandy stream with inked rocks, spring trees in dry-brush foliage and a winding path where a small man in an indigo jacket leads a packhorse; and a dense foreground of bushes, pale bamboo leaves and one tall cedar. There is no foreground figure, signature or seal, and the middle stays open for the clock and controls. At rest the whole scene is a grey ink wash; while awake a coloured painting fades in over it and the blossom fills out. It is always spring morning: the time of day changes nothing. While awake with motion on, mist drifts slowly, a few petals fall and the man and horse climb the path on a long loop. Stillness, hidden pages, other themes and hidden scenery stop all of it. A static paper grain covers the sheet. No raster images or external resources.

Zhuangzi pictures Zhuangzi's butterfly dream as an original inline SVG ink-wash landscape at a fixed blue-grey dusk: layered misty ridges, a low moon, still water, a bent old pine on a knoll and a small scholar asleep against its trunk. A red seal-style mark drawn as shapes (no characters or text) is the settings button. At rest everything but the seal is muted ink and the scholar is the focus. Only while a wake lock is held does a second layer fade in, with a single jade butterfly and a few motes, while the scholar fades back without disappearing. With motion on, the butterfly drifts around a slow closed path, its wings flipping, and the motes rise; Stillness, hidden pages, other themes and hidden scenery stop them. The time of day changes nothing. A static paper grain covers the sheet. No raster images or external resources.

Windmill is an original hand-drawn scene in black ink on flat, warm yellow paper: a leaning stone windmill with four torn lattice sails on one side, Don Quixote on a bony Rocinante with his lance raised on the other, and a solid black band of soil and grass along the bottom that carries the footer controls. It borrows only general ideas and a palette direction from a well-known webcomic and the Don Quixote story; nothing is traced or copied, and the artwork has no text, speech bubbles or other characters. It stays distinct from the Quixote theme. Only while a wake lock is held does a warmer glow fade in over the paper; with motion on, the sails turn slowly and horse and rider sway very slightly. Stillness, hidden pages, other themes and hidden scenery stop both. The time of day changes nothing. On small screens the status and timer sit on a slip of paper so they stay readable. Inline SVG shapes only; no raster images or external resources.

Impression is an original SVG redraw of the composition of Claude Monet's public-domain painting "Impression, Sunrise" (1872): a pale blue-grey misty harbour of short brushstroke-like marks, faint masts, cranes and smoking chimneys on the horizon, three dark rowboats with small figures, and a small orange-red sun low and left of centre with a broken reflection. At rest the colour is cool and the sun dim. Only while a wake lock is held does a second layer fade in to brighten the sun and its reflection. With motion on, three reflection layers crossfade, mist drifts and the boats rock slightly; Stillness, hidden pages, other themes and hidden scenery stop them. The time of day changes nothing. A static canvas grain covers the sheet. No photograph or scan of the painting is used, and nothing external is requested.

Lookout is an original fire-lookout scene in a flat, layered-poster style: a small hut on a rocky ridge, four receding pine-ridge silhouettes, a wide gradient sky, a far smoke wisp and two bands of mist, with no people. The sky and ridges follow the hour through night, pre-dawn, sunrise, midday, golden hour and sunset, including the 24-hour preview, with stars and a dim moon at night. At rest a cool grey veil lies over the land. Only while a wake lock is held does the veil lift and the hut windows light. With motion on, the mist drifts and the smoke rises and thins; Stillness, hidden pages, other themes and hidden scenery stop them. It copies no game's name, characters, logo, tower or palette.

Fog is an original misty forest: seven rows of tall, tapering trunks from pale blue-grey at the back to near-black at the front, each row dissolving into the next through a gradient of mist, with the canopies never in view. A soft warm sun glows at upper right with a few faint light shafts, leaving the centre clear for the clock, and a dark grey-green rise with pale mist bands forms the ground. At rest the sun is dim. Only while a wake lock is held does the sun and its light brighten. With motion on, four wide mist layers drift sideways, the sun breathes, warm motes rise through the light and a tiny lantern-bearing wanderer crosses the distance on a three-and-a-half-minute loop; Stillness, hidden pages, other themes and hidden scenery stop them. Time of day changes nothing, and the art is flat shapes and gradients with no filters or images; the wanderer is the only figure.

Early Autumn is an original evocation of Qian Xuan's handscroll of the same name: warm, pale paper with ochre stains along the top edge and slightly darker corners, tall and fine grasses in straw, sage and ochre rising from the bottom edge, low dark herbs at left, and at right two folded lotus leaves, one ochre and mottled, one grey-green, with a frog sitting on the larger. Three dragonflies (red, pale blue-grey and orange) hover at upper right, a black moth and a bee hang in the middle air, a black beetle clings near the tip of a tall blade, and a katydid and two grasshoppers stand low at left. Faint grey reeds, soft ink washes and tiny specks lie on the paper behind the plants, and the dragonflies have four broad translucent wings splayed in an X. Every plant dissolves into a soft wash of paper at the bottom so the footer stays legible, and the clock sits on clear paper with a halo behind its words. At rest a cool grey veil lies over everything. Only while a wake lock is held does the veil lift and a low golden light warm the upper right. With motion on, three clusters of tall grass sway, the dragonflies hover while the wings shimmer and the red one darts across the sky and back on a three-minute loop, the moth flutters, the bee wanders, the frog breathes, the katydid leans and one grasshopper hops aside and, much later, back; Stillness, hidden pages, other themes and hidden scenery stop them all. Time of day changes nothing, and the art is flat shapes and gradients with no filters or images.

Shan shui is a Chinese ink landscape on warm silk, drawn in the browser as SVG with a fixed seed: two tall dark peaks at left and right, pale distant ranges, wide mist bands, dark rocks in both lower corners, a windswept pine on the left, a lone fisherman on pale water, a few birds and one red seal (`#b8322a`) at bottom right, with an invented signature glyph (a peak over a wave) rather than real characters or imitation writing. The centre stays open for the clock and controls, and it stays distinct from Zhuangzi and Fog. It is painted once, the first time the theme is selected and after the page has painted; resizing, resyncing and switching themes never repaint it, and other themes never pay for it. At rest it is still; only while a wake lock is held does the silk warm and, with motion on, the mist drift, the boat bob and the birds cross now and then. Stillness, hidden pages, other themes and hidden scenery stop them. A static woven grain covers the silk. The brush, `themes/shanshui-brush.js`, is an approved exception to the no-libraries rule: a local classic script adapted from {Shan, Shui}* by Lingdong Huang (MIT, full notice kept in the file), without the original's interface and isolated so it changes no built-ins and adds only `Stillwake.shanshui()`, `Stillwake.shanshuiScroll()` and `Stillwake.shanshuiPaper()`. The noise function the original took from p5.js is LGPL 2.1, not MIT, so it stays in its own file, `themes/p5-noise.js`, with its notice and changes recorded and the licence in `licenses/LGPL-2.1.txt`. It downloads nothing and needs no build step.

Changjuan is an endless ink handscroll that stays close to the original {Shan, Shui}*: the upstream planner and objects (outlined mountains, pines, shores, houses, pagodas, boats and pale distant ranges) in grey ink on grainy cream paper, with no birds or added mist. The additions are wooden rollers at both ends, small collector's seals pressed into some tiles, and one red seal (#b8322a) at bottom right carrying the invented signature glyph. Clicking that seal is an easter egg that cycles the scroll through 1x, 10x and 40x speed. One strip moves left a few pixels a second, only while a wake lock is held, motion is on, the page is visible and scenery is shown; Stillness, hidden pages, other themes and hidden scenery stop it. Drawing is lazy: after the page has painted, the first time the theme is selected, tiles are composed one object at a time in idle time and painted once onto canvases; a spare waits beyond the edge, and each time the strip has moved a whole tile the oldest is dropped and a new one drawn, so the scroll has no end. Nothing runs per frame. A fixed seed makes the journey the same on every visit. Wallpaper export keeps only the tiles in view.

The confirmed product name is Stillwake: "still awake," with the calm feeling of stillness.

## Future Work

- Package as a Chrome extension that opens Stillwake in a full tab: add `manifest.json`, PNG icons and a background script for the toolbar button. Decide then whether to use the `power` permission, which would keep the screen awake even when the tab is hidden.

## Evidence on Hand

- `index.html`, `app.js`, `styles.css`, `states.css`, `themes/` and `shared/`: the current implementation, stored alongside this document. Keep scripts in files rather than inline, for Chrome extension compatibility.
- User feedback approving the evolving pond appearance and requesting theme-specific script-copy interactions.
- Browser-preview observations confirming theme switching and visible awake-state animation.
- The reference site is https://nosleep.page/. Its full implementation was not inspected; this page is an independently built interpretation.

- `docs/`: field notes on the reasoning behind each theme.

No customer evidence, performance benchmarks or independent policy compatibility results are established.

## Product Principles

1. Keep long-running work unobtrusive rather than competing for attention.
2. Preserve the user's ability to choose among the established themes.
3. Make practical actions understandable while adding restrained personality.
4. Distinguish successful wake-lock acquisition from guaranteed prevention of every lock or disconnect.
5. Keep the browser experience usable without installing additional software.

## Open Decisions

- Distribution beyond GitHub Pages, and licensing.
- Accessibility requirements beyond the implemented legible text, keyboard controls, responsive layout, and independent motion control. Formal accessibility certification and physical-device testing are not established.
- Whether copied PowerShell scripts are authorized in managed environments.
- Long-term usage-history retention and reliability expectations.
