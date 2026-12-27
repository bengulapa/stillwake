# Stillwake

A calm browser-based screen keep-awake tool, with pond, zen, moon, hours, alto, sea, quixote, umwelt, makahiya, satoyama, zhuangzi, windmill, impression, lookout, fog, early autumn, shanshui, changjuan, petrichor, celadon, bamboo, clover, mantis, space and mariposa themes.

**Use it online:** <https://bengulapa.github.io/stillwake/>

The story and reasoning behind each theme is in [the theme field notes](docs/README.md).

## Use

Open the online page, or `index.html` from a copy of this repository, in a supported browser and press **rest** to request a screen wake lock. The button reads **awake** only while a lock is held. Keep the page visible; browsers can release the lock when the page is hidden or power conditions change.

**Stillness on** pauses decorative motion without releasing the wake lock. **Stillness off** enables gentle animation. The default follows the system's reduced-motion preference.

Moon is dim at rest, with warm honey-yellow moonlight and slowly drifting clouds while awake; the moon shows today's lunar phase, calculated offline and drawn as seen from the northern hemisphere. Stillness freezes the clouds, and the selected theme is remembered locally.

While awake with stillness off, small koi of varied sizes, colors and markings occasionally glide through Pond. Only one visits at a time, in a lane clear of text and controls. Wildlife waits 18–32 seconds before its first visit; later koi visits are 75–110 seconds apart and bird flocks 80–140 seconds apart. Small flocks of birds cross the Hours sky during the day. At night, a few softly twinkling stars replace the birds, fading in at dusk and out at dawn. Stillness, resting, switching theme or hiding the page removes them.

In Pond, click or tap outside the controls to drop a ripple and reveal a small koi at that spot, even at rest. The koi drifts gently for seven seconds; another tap replaces it, keeping only one fish visible. With stillness on (including the reduced-motion default), a brief static ring and koi appear instead. Hiding scenery disables both effects. Moon clouds drift only while a wake lock is held and stillness is off; hidden pages pause decorative motion.

Hours shifts its colors with the local time of day (navy night, yellow morning, sky-blue noon, orange-to-red sunset, plum dusk), easing continuously between them, with a sun or moon that crosses the sky and soft hills below. Text switches between light and dark to stay readable. Its settings button is an hourglass that turns over when clicked.

Alto is an original desert interpretation inspired by *Alto's Odyssey*: asymmetric dunes with wind-cut crests, distant sandstone formations and a sun or moon. A small sand surfer follows the foreground ridge only while a wake lock is held. Stillness freezes the surfer in place; resting or hiding scenery removes it. Short windows omit the surfer to keep text and controls clear. Its local-time palette moves from golden morning to a dusty blue-and-sand day, warm sunset, plum twilight and indigo night. While awake with motion enabled, faint stars twinkle at night. Click the sun or moon in Hours or Alto to preview a full day in 48 seconds; it resets automatically, and clicking again or switching themes cancels.

Sea has quiet seaglass water: a low resting ripple grows smoothly into broader rolling waves while awake. Stillness freezes the water, and hiding scenery removes it without releasing the wake lock. The seashell opens Settings.

Quixote looks across gentle hills, slowly fading between green and golden, to a windmill on the left that is joined by others emerging from fog over a two-minute loop; wider screens show more hills and windmills. Their sails turn slowly only while a wake lock is held and motion is enabled; resting, Stillness, hidden scenery and hidden pages pause them. A windmill icon opens Settings.

Umwelt shows the screen as another creature might sense it, inspired by [xkcd 1037](https://www.explainxkcd.com/wiki/index.php/1037:_Umwelt). Your browser picks the creature (bee, pit viper, bat, octopus or tick); your OS, clock, weekday, time zone, window and display change its colors and motion. Find the eye in the top corner to read what it senses, borrow another creature's eyes, or select **Use approximate location** for an optional regional color shift. You can cancel or forget it; canceling ignores late results, but a browser permission prompt may need its own dismissal. Location is never requested automatically; raw coordinates are rounded immediately, and environment/location details are neither saved nor sent by Stillwake. Reloading clears location. Click its sun or moon for the same 24-hour preview. The reasoning behind each creature is in [Umwelt: field notes](docs/umwelt.md).

Makahiya is a garden of shy *Mimosa pudica* seen from above, stirred by a breeze while awake. Brush a leaf and it folds; click or tap near one and it droops while the fold ripples outward. Click or tap a flower and its petals blow away. Everything comes back after a few seconds. Pink blooms open while awake. The reasoning is in [Makahiya: field notes](docs/makahiya.md).

Satoyama is a spring hill village painted on old silk: thatched farmhouses, plum blossom, mist, a stream and a man leading a packhorse up the path. It rests as a grey ink wash and takes colour while awake. The reasoning is in [Satoyama: field notes](docs/satoyama.md).

Zhuangzi is the butterfly dream in ink: a scholar asleep under a pine at dusk. While awake a jade butterfly wanders the sky and the sleeper fades. The passage and the reasoning are in [Zhuangzi: field notes](docs/zhuangzi.md).

Windmill is an ink drawing on yellow paper: a windmill, a black band of soil and a knight with a lance. While awake the paper warms and the sails turn. It is described in [Windmill: field notes](docs/windmill.md).

Impression redraws the composition of Monet's "Impression, Sunrise": a misty harbour, small boats and one orange sun. While awake the sun brightens and the water shimmers. It is described in [Impression: field notes](docs/impression.md).

Lookout is a fire-lookout hut above layered pine ridges, coloured by the hour. While awake the lamp comes on. It is described in [Lookout: field notes](docs/lookout.md).

Fog is a misty forest of tall trunks dissolving row by row into the haze, with a pale sun at upper right. While awake the sun brightens and the mist drifts. It is described in [Fog: field notes](docs/fog.md).

Early Autumn is a pale handscroll meadow after Qian Xuan: tall grasses, a folded lotus leaf with a frog, three dragonflies, a moth, a bee and grasshoppers on warm paper. While awake the cool grey lifts, the grasses sway, the dragonflies hover and dart and the moth flutters. It is described in [Early Autumn: field notes](docs/autumn.md).

Shan shui is a Chinese ink landscape on silk, painted in your browser the first time you choose it, using brushwork adapted from [{Shan, Shui}*](https://github.com/LingDong-/shan-shui-inf) (MIT). While awake the mist drifts, the boat rocks and birds cross. The seal carries an invented signature glyph. It is described in [Shan shui: field notes](docs/shanshui.md).

Changjuan is the same brush, by Lingdong Huang, as an endless ink handscroll. Both use a noise function from [p5.js](https://github.com/processing/p5.js) ([LGPL 2.1](licenses/LGPL-2.1.txt)). It unrolls very slowly (about eight minutes a screen) and draws new tiles ahead of the edge, so it has no end. It is described in [Changjuan: field notes](docs/changjuan.md).

Petrichor is a window in the first minutes of rain, with a warm blurred streetlight and a dark pavement beyond. At rest the rain has just stopped and the glass is beaded and misted; awake, drops slide down, the light warms and the streaks fade in. The weekday sets how hard it rains, a few more things arrive the longer the screen stays awake, and each hour leaves a few wiped, hand-sized patches on the glass. It is described in [Petrichor: field notes](docs/petrichor.md).

Celadon is pale grey-green glaze seen very close, edge to edge. At rest its crackle is nearly lost; awake, the net shows, tea settles into the oldest cracks, and window light drifts across. The date picks one of five kiln firings, a tap or a resting mouse warms a spot, and the crackle branches inward the longer the screen stays awake. It is described in [Celadon: field notes](docs/celadon.md).

Bamboo is a close, green grove of layered stalks with light through the leaves. The wind follows the weekday, and the longer the screen stays awake the more arrives: shoots, birds, a snake, fireflies and finally a panda. It is described in [Bamboo: field notes](docs/bamboo.md).

Clover is a field of deep green clover. A tap sends a soft ripple of lighter green that fades back over several seconds, and the field remembers taps for a few minutes as a faint path. One four-leaf clover hides at a new spot each day, and the longer the screen stays awake the more arrives: white flowers, bees, ladybirds, a butterfly and a snail. It is described in [Clover: field notes](docs/clover.md).

Mariposa is a field of copper atlas moths resting on leaves and bark on a tropical forest floor at night, seen from above. Awake, their wings open, a few beat slowly and the lamp lights. The lamp is the Settings button. Time awake brings more moths, fireflies, pale night flowers, a gecko and finally a second atlas moth. It is described in [Mariposa: field notes](docs/mariposa.md).

Click the theme's rock, bowl, star, hourglass, dune, seashell, windmill, lens, bloom, farmhouse, butterfly, trunk, dragonfly, peaks, piece of glaze, ringed planet or lamp to open the **Settings** popup and show or hide help text, the session counter, usage totals, the date, and scenery/effects. Use **close**, press Escape, or click outside the popup to dismiss it. Choices are remembered locally; hiding items does not stop the wake lock or usage tracking, and errors stay visible. The clock, keep-awake button and controls remain available. **About Stillwake**, inside settings, shows the app version.

Hours uses warm charcoal on bright skies and ivory on dark skies, falling back to black or white wherever the softer colors would reduce normal-text contrast below 4.5:1.

Click the **camera icon in the top-right corner** to download a PNG of the current scene, without the clock, date, text, buttons or popup. The translucent icon brightens gently on hover or keyboard focus, revealing a tooltip; Escape dismisses it. The export preserves the current colors and visible scenery, including the current animation frame, at the window's size and display pixel density. Hidden scenery stays hidden. The image is generated locally; no screen-sharing permission or upload is needed.

The page displays local time, acquired session time, and locally saved daily and weekly totals. No installation or build step is required.

For a local web preview, if Python is already installed:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Then open `http://localhost:8000`. Public hosting should use HTTPS. Browser support, permissions and secure-context requirements still apply.

## Optional Windows script

Open Settings with the pond's rock, the zen theme's singing bowl, the moon theme's star, the hours theme's hourglass, alto's dune, sea's seashell, quixote's windmill, umwelt's lens, the little makahiya plant, satoyama's farmhouse, zhuangzi's red seal, windmill's little mill, impression's small sunrise, lookout's hut, fog's tall trunk, early autumn's dragonfly, shanshui's peaks or changjuan's scroll, petrichor's rainy window, celadon's piece of glaze, bamboo's stalk, clover's leaf, mantis's head, space's ringed planet or mariposa's lamp, then select **Copy keep-alive script**. If copying is blocked, the script appears inside Settings for manual copying.

Run it in a separate Windows PowerShell window; stop it with Ctrl+C. Use it only where your device or organization's policies permit it. Neither the page nor the script guarantees prevention of every policy-enforced lock or remote disconnect.

The script requires FullLanguage mode and permitted `WScript.Shell` COM automation. Restricted language modes stop with an explanation before the loop starts. COM construction or keypress errors also stop the script before any themed success message. If automation is blocked, use an approved environment or ask your administrator for assistance; do not change security policies to run it.

## Project files

- `index.html`: the shared page, plus one stylesheet and script tag per file.
- `app.js`: the wake lock, timer, settings, wallpaper export and theme switching. Scripts stay out of the HTML so the page can run under a Chrome extension's content security policy.
- `styles.css` and `states.css`: shared page styles, and the rules that override every theme.
- `themes/`: one script and stylesheet per theme. See [Adding a theme](docs/adding-a-theme.md).
- `shared/`: the time-of-day sky and passing wildlife, used by several themes.
- `favicon.svg`: tab icon. Keep it with the files above.
- `docs/`: field notes for each theme.
- `AGENTS.md`: theme performance rules.
- `PRODUCT.md`: product purpose, requirements and open decisions.
- `audit.md`: historical technical audit, annotated with the subsequent implementation pass.

Browser storage keys retain their original `nosleep-` prefix to preserve existing preferences and history.
