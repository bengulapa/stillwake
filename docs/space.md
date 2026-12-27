# Space: field notes

Why the theme looks and behaves the way it does.

## The idea

A wide window onto deep space, as if the page were a porthole on a ship drifting very slowly. Violet and rose gas clouds fill the middle distance, a fine dust of stars sits in front, and a ringed gas giant with banded stripes hangs on the right. A small constellation is drawn in thin lines in the upper left. It is quiet, cold and unhurried, and it is not the moon, hours or alto night skies: there is no horizon, and no ground.

## What you see

**At rest:** muted and dim. The nebula is a low, dusty violet, the stars are few and the planet sits calm in its first position.

**Awake:** a second, brighter nebula layer fades in over the first and a brighter set of stars joins the field. The planet drifts up and across on a very long loop (about twenty minutes), going off the edge and coming back. A shooting star crosses now and then, and a comet passes rarely.

## The touch

Nothing is announced; these are there to be found.

- **The date picks the constellation.** The month chooses a seasonal motif: Orion in winter, the Plough in spring, Scorpius in summer, Cassiopeia in autumn. It uses the theme time, so the 24-hour preview shows it too.
- **The window changes the framing.** A wide window crops the nebula in a little closer, a tall or phone-shaped one crops it much tighter, so the clouds stay composed at any size.
- **The comet knows the weekday.** The rare comet carries a tail colour for the day of the week. Tap an empty patch of space and a faint note appears for a few seconds, such as "Summer sky · Scorpius · Friday's comet". Nothing is saved or sent.

## What grows the longer it stays awake

Time awake is counted only while a wake lock is held, resets when you let it rest, and is never saved. The first view is complete; these arrive quietly, each fading in over a few seconds.

| Awake for | What arrives |
|---|---|
| 5 minutes | More stars across the field |
| 15 minutes | The planet's moon begins to orbit, and a small second moon appears |
| 30 minutes | A smaller, blue second planet |
| 60 minutes | A satellite crossing, and a tumbling asteroid |
| 120 minutes | A distant galaxy, edge-on. This is the last stage |

At most about six things move at once. In Stillness every arrival stays in place without moving, and hiding scenery hides all of it. Everything stays clear of the clock area on a phone and a desktop.

## How it is made

An original SVG evocation, not copied from any artwork. The stars are generated once from a fixed seed, never animated. The nebulae are static blurred shapes in two palettes, and the awake layer fades in over the first. The planet, moon, satellite, asteroid, shooting star and comet are each a separate HTML wrapper with its own SVG, so only `transform` and `opacity` are animated. There are no per-frame scripts. Motion is declared only under the awake, gentle, visible, scenery-shown selector, so leaving that state stops it at once.

## Honest limits

- The constellation is a date-based seasonal motif for the northern hemisphere. It is not the sky above you: the page never asks for your location, so it cannot show a location-accurate sky.
- The constellations, planets and galaxy are stylised shapes, not star charts.
- The moon's orbit is a simple circle and never passes behind the planet.
- The comet and shooting star come round on fixed loops, not at random.
- The final stage has the most static art to paint; it is still light, but is the heaviest the theme gets.
