# Umwelt: field notes

Why the theme looks and behaves the way it does.

## The idea

*Umwelt* is German for "environment". The biologist Jakob von Uexküll used it for something narrower: the world as one particular animal senses it. A dog, a fly and a person in the same room are in three different worlds.

[xkcd 1037](https://xkcd.com/1037/), an April Fools' comic from 1 April 2012, applied that to the web: what you saw depended on things about you, such as your location, browser and window size.

The theme borrows that idea, not the comic's art or text. **There is one place, and your browser decides which animal is looking at it.**

Three rules shaped it:

1. **Every input should do something you can see.** A list of detected settings is a diagnostics page, not a world.
2. **The explanation is hidden.** You meet the world first. The eye in the top corner is there if you get curious.
3. **Nothing leaves the tab.** It reads only broad hints, and location is never requested unless you press the button.

## The five creatures

Which animal got which browser is a playful choice. There is no science in it.

### Bee (Chromium browsers)

**What you see:** a honeycomb with waves of light, flowers with bright rings at their centres, and one bee tracing a figure of eight.

**Reasoning:** the honeycomb stands for compound vision. The flower rings stand for nectar guides, markings that many flowers show in ultraviolet and we can't see. Since screens can't show ultraviolet, contrasting colours stand in for it.

**The dance:** real honeybees use a waggle dance to tell their sisters where food is. The angle of the run gives the direction relative to the sun, and its duration gives the distance. Karl von Frisch decoded this and shared a Nobel Prize in 1973. Ours takes a liberty: it works like a 24-hour clock hand, pointing up at noon, right at 6 PM, down at midnight and left at 6 AM.

**Interaction:** cells light up near your pointer. A tap sends out six rings.

**Tidbits:** bees see ultraviolet, blue and green, and see red poorly. A worker's eye is made of thousands of tiny lenses.

### Pit viper (Firefox)

**What you see:** pulsing patches of heat and up to three snakes flicking their tongues.

**Reasoning:** pit vipers have a heat-sensing pit between each eye and nostril. The patches are warm prey, and the pulse is a heartbeat.

**Tidbits:** the heat signal is combined with vision in the snake's brain. The yellow-to-purple colouring is a human convention from thermal cameras. Nobody knows what it feels like to the snake.

**Interaction:** one snake turns toward your pointer. A tap leaves a burst of warmth.

### Bat (Safari)

**What you see:** an almost empty cave. Rings spread from two bats, and stalactites, stalagmites and moths appear as each ring passes.

**Reasoning:** echolocation builds a picture out of returning sound. So shapes exist only while the echo is fresh, then fade. The darkness is the point.

**Interaction:** your pointer becomes a third caller. A tap sends one big ping.

**Tidbits:** most bat calls are too high for us to hear. Philosopher Thomas Nagel chose bats for his 1974 essay "What Is It Like to Be a Bat?", arguing that knowing how echolocation works still doesn't tell you how it feels.

### Octopus (Edge)

**What you see:** nine tentacles (yes, one too many for an octopus) and spots that swell and fade.

**Reasoning:** the arms explore, and the spots echo the pigment cells octopuses use to change colour.

**Interaction:** arms reach toward your pointer. A tap releases a cloud.

**Tidbits:** about two thirds of an octopus's neurons are in its arms. Some octopus skin contains light-sensitive proteins. Most octopuses are also thought to be colour-blind, so our rainbow is a fine irony.

### Tick (everything else)

**What you see:** grass or fur, a drifting patch of warmth and a trail of particles.

**Reasoning:** this is Uexküll's most famous example. His tick's world had very few signals: the smell of butyric acid from a mammal's skin, warmth, and touch. It is a small world, so it is the quietest scene.

**Interaction:** the blades bend away from your pointer. A tap makes a single ripple.

**Tidbits:** ticks smell using an organ on their front legs. Uexküll reported that ticks had been kept alive for 18 years without feeding, waiting.

## What your variables change

| Input | Effect | Why |
|---|---|---|
| Browser | Chooses the creature; lightly tints the sky | It is the "body" you browse in |
| Operating system | Base hue: Windows lagoon, macOS apricot, Linux amber, Android green, iOS rose, other violet | Gives each machine its own palette |
| Time of day | Sky colour and the bee's dance angle | Animals live by light |
| Day of week | Speed: Sun 0.75×, Mon 1.2×, Tue 1.1×, Wed and Thu 1×, Fri 0.9×, Sat 0.8× | Brisk early week, lazy weekend |
| Time zone | Direction of currents | A rough sense of place that needs no permission |
| Location (optional) | Longitude nudges the currents; latitude shifts the hue | A finer sense of place, only if offered |
| Window size | How many things there are | A bigger habitat holds more |
| Display type | Size: touch 1.25×, compact 1.1×, desktop 1× | Keeps small screens legible |
| Pointer and taps | Creature-specific reactions | A world should notice you |
| Awake or resting | Resting is dimmer and runs at 0.35× speed | Ties the scene to what the app does |
| Time awake | Grows up to 50% over 20 minutes | Rewards staying |

## Where it is weaker than it sounds

- **The hue shift is not "warmer" or "cooler".** Latitude rotates the base hue by a fixed amount, so the result depends on your operating system.
- **The pit viper mostly ignores your operating system.** Its heat and body colours are fixed. The system hue shows only in faint halos, tongues and tap bursts.
- **The bat ignores time zone and longitude.** Its cave has no current.
- **Browser detection is a guess.** Brave and Opera count as Chromium, so they get the bee. So does Chrome on iPhone. A touchscreen laptop counts as a touch display.

## How it behaves

- Everything is drawn in code on one canvas, with no image files.
- To stay light, it draws at most 24 frames a second (about 12 while resting) on a canvas of about 1080p, scaled up on larger screens. It stops when the tab or scenery is hidden. On bigger screens the bee's honeycomb cells grow, so their number stays manageable.
- **Stillness** shows a frozen frame.
- **Save wallpaper** redraws at your screen's full resolution and leaves out text and controls.
- Borrowed eyes last until you reload.
- Location is rounded to 5° of latitude and 15° of longitude, held in memory only, and can be forgotten.
- Clicking the sun or moon plays a whole day in 48 seconds.

## Try this

1. Borrow each creature, then move your pointer and tap empty space.
2. Play the 48-second day as the bee and watch the dance turn.
3. Leave it awake for 20 minutes and compare.
4. Resize the window.
5. Save a wallpaper from each creature.
