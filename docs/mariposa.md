# Mariposa: field notes

## The place

You look straight down on a tropical forest floor at night. Moss, fallen sticks and scattered leaf litter fill the dark. Atlas moths rest on broad leaves and a length of bark, each turned its own way and none the same size. Their wings are copper, rust and bark brown, with thin cream bands and triangular windows through which the leaf below shows. The hooked outer tips suggest a snake's head. A furry body and two comb-like antennae sit between the broad wings. The middle stays open for the clock and the circle, as in the Makahiya field.

At rest the wings are half folded and the lamp, which is the Settings button, is dark. With a held wake lock they open and a faint warm light settles over the floor. Three of the four moths then beat their wings, each on its own slow rhythm, and the two largest twitch their antennae now and then. The windows take on a pale honey light, three fireflies pulse, and the lamp glows. On a phone the same moths move to the edges above and below the controls.

## The lamp

There is no separate lamp control. The small lantern at the corner is the existing Settings button, with the same keyboard behaviour and the same label ("A lamp: open settings"). It is dim while resting and lit while a wake lock is held. It never acquires or releases the lock, requests location or saves anything.

Stillness keeps the growth but changes poses instantly instead of moving them. Hidden scenery hides every moth, flower and firefly, and a hidden page pauses motion. Other themes carry none of it.

## What grows

Arrivals derive from the current acquired session time, not wall-clock time or a saved visit history. Each stage fades in over five seconds, without changing the complete first composition.

| Awake for | Arrival |
|---|---|
| 5 minutes | A small moth on a leaf at the right, beating its wings |
| 15 minutes | Three more fireflies, held as still points of light |
| 30 minutes | Three pale night flowers opening at the lower left |
| 60 minutes | A gecko on the floor at the lower right, a moth on a leaf at the left that beats its wings, and two more still fireflies |
| 120 minutes | A second, still atlas moth on a leaf at the lower left; the last stage |

Growth remains visible in Stillness. Switching away and back derives the same stage from `Stillwake.sessionMs()`. Stopping returns to the first composition; a new wake session starts from zero. The gecko, flowers, later fireflies and last moth stay still, so growth adds at most two flapping moths to the three of the opening scene.

## Reasoning and limits

Mariposa is a Filipino word commonly used for butterfly, not a precise species name. Here it names an atlas-moth evocation, led by *Attacus atlas*, rather than Zhuangzi's blue dreaming butterfly. The Philippines also has *Attacus lorquinii*; this is not a taxonomic illustration of that species. The transparent windows, broad reddish wings, patterned margins, feathered antennae and hooked tips matter more here than a species-perfect silhouette. Real atlas moths seldom fly in daylight and rarely beat their wings while resting; the slow beating here is for the viewer.

The layout borrows its spirit from the Makahiya theme: individual natural subjects scattered over a field. It is original inline SVG art, not traced from a photograph or another artist's work. Every moth is drawn from the same wing, so size, angle and perch are what tell them apart. Each moving wing has its own HTML wrapper and SVG, and motion uses only transform and opacity on whole elements. There is no canvas, per-frame script, external resource or time-of-day calculation. The forest is always night. The leaves, flowers and gecko are stylised, not identified species. Moths are placed by hand and reflow only at phone and short-window breakpoints, so a very odd window shape may bring a moth close to the controls.
