# Mariposa: field notes

## The place

A large moth rests on a curved branch in a tropical night forest. Its wings are copper, rust and bark brown, with thin cream bands and triangular windows through which the forest can be seen. The hooked outer tips suggest a snake's head. A furry body and two comb-like antennae sit between the broad wings. Deep green trunks, a small moon and unequal leaves frame an open centre.

At rest the wings are half folded and the lamp is dark. With a held wake lock they open, a warm wash fades into the forest, and the lamp lights. The wings slowly draw in and out, the antennae occasionally twitch, a small moth flutters near the lamp, and three fireflies pulse. The portrait is above the central controls on a phone, and to their left on a wide screen.

## The touch

The little hanging lamp is a separate, keyboard-accessible control. Nothing announces the discovery: tap it while awake to turn it off. The smaller moths scatter a short way into the dark; turn it on and they return. The transparent wing windows catch a pale honey reflection when the lamp is on. The large moth stays on its branch. The lamp never acquires or releases a wake lock, changes settings, requests location or saves anything.

Stillness keeps the same lamp response and growth, but changes the poses instantly rather than moving them. Hidden scenery hides the lamp and every visitor; a hidden page disables interaction and pauses motion. Leaving the theme resets the lamp to its default, ready for the next visit.

## What grows

Arrivals derive from the current acquired session time, not wall-clock time or a saved visit history. Each stage fades in over five seconds, without changing the complete first composition.

| Awake for | Arrival |
|---|---|
| 5 minutes | A second small brown moth near the lamp |
| 15 minutes | Three more fireflies, held as still points of light |
| 30 minutes | Three pale night flowers opening from the low foliage |
| 60 minutes | A gecko on the branch, a third small resting moth, and two more still fireflies |
| 120 minutes | A second, smaller atlas moth on its own branch at lower right; the last stage |

Growth remains visible in Stillness. Switching away and back derives the same stage from `Stillwake.sessionMs()`. Stopping returns to the first composition; a new wake session starts from zero. The second atlas moth and later fireflies stay still. Growth adds only one moving wrapper to the early scene.

## Reasoning and limits

Mariposa is a Filipino word commonly used for butterfly, not a precise species name. Here it names an atlas-moth evocation, led by *Attacus atlas*, rather than Zhuangzi's blue dreaming butterfly. The Philippines also has *Attacus lorquinii*; this is not a taxonomic illustration of that species. The transparent windows, broad reddish wings, patterned margins, feathered antennae and hooked tips matter more here than a species-perfect silhouette.

This is original inline SVG art, not traced from a photograph or another artist's work. Each moving wing has its own HTML wrapper and SVG; motion uses only transform and opacity on whole elements. There is no canvas, per-frame script, external resource or time-of-day calculation. The forest is always night. The lamp response is an artistic shorthand for moths coming to light, not a simulation of their navigation. The flowers and gecko are stylised, not identified species. The lamp's invisible button is excluded from wallpaper; its separate artwork and current light state remain.
