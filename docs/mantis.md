# Mantis: field notes

Why the theme looks and behaves the way it does.

## The idea

A praying mantis clings to a tall green stem, high on the right of a deep blue evening. It is a plain portrait: you stand a little way off and watch, with no creature's-eye view (that is Umwelt's job). The head is a small triangle with two large eyes, the long forelegs are folded under it as if in prayer, the thorax is long and narrow, the wings lie folded down the back, and six legs hold on to the stem.

## What you see

**At rest:** muted and still, a grey-blue dusk with the mantis in its stillest pose.

**Awake:** the blue brightens, a second, lighter layer fading in over the first. The plant sways very slightly on a long loop, and now and then the head turns. A small insect drifts across the far distance.

## The touch

Nothing is announced; these are there to be found.

- **The head follows you.** Move the pointer or tap anywhere and the head turns toward that spot a moment later, then settles back to rest after about nine seconds of stillness. It is the only thing the pointer does, and nothing is saved or sent.
- **Colour follows the hour.** The mantis and plants crossfade between green and brown by the device clock: green from 9:00 to 16:00, brown from 21:00 to 5:00, with a slow change at dawn and dusk. It uses the theme time, so the 24-hour sky preview shows it too.
- **A rare strike.** About every 200 seconds of motion time a pale moth drifts past and the mantis snaps its forelegs out at it, then folds them back. The moth always escapes.

## What grows the longer it stays awake

Time awake is counted only while a wake lock is held, resets when you let it rest, and is never saved. The first view is complete; these arrive quietly, each fading in over a few seconds.

| Awake for | What arrives |
|---|---|
| 5 minutes | A second, paler stem with leaves behind the first, ending in a bud |
| 15 minutes | The buds open into pink and white blooms, and a small fly begins to drift |
| 30 minutes | A third stem, and dew drops hanging from the leaves, with a glint travelling between them |
| 60 minutes | More leaves, and a bee crossing the scene |
| 120 minutes | A second, smaller mantis on the back stem. This is the last stage |

At most about six things move at once: the sway, the head turn, the strike, the moth and the distant insect, plus the newest stage's own motion. In Stillness every arrival stays in place without moving, and hiding scenery hides all of it. Everything stays clear of the clock area.

## How it is made

An original SVG evocation, not copied from any artwork. The body, forelegs, head and stems are separate HTML wrappers, each with its own SVG, so the browser animates only `transform` and `opacity` on whole elements. The head follows the pointer through a throttled listener that sets one custom property, never a per-frame script. Motion is declared only under the awake, gentle, visible, scenery-shown selector, so leaving that state stops it at once.

## Honest limits

- The mantis is stylised: the legs and wings are simplified shapes.
- The strike is brief and fixed in shape; it does not aim at the pointer.
- On a phone the stems run behind the controls; they are decorative and kept faint.
- The colour change is by hour only; it does not know the season.
