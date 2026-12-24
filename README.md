# Stillwake

A calm browser-based screen keep-awake tool, with pond, zen, moon and hours themes.

## Use

Open `index.html` in a supported browser and press **rest** to request a screen wake lock. The button reads **awake** only while a lock is held. Keep the page visible; browsers can release the lock when the page is hidden or power conditions change.

**Stillness on** pauses decorative motion without releasing the wake lock. **Stillness off** enables gentle animation. The default follows the system's reduced-motion preference.

Moon is dim at rest, with warm honey-yellow moonlight and slowly drifting clouds while awake. Stillness freezes the clouds, and the selected theme is remembered locally.

While awake with stillness off, faint koi glide through Pond and small flocks of birds occasionally cross the Hours sky during the day. At night, a few softly twinkling stars replace the birds, fading in at dusk and out at dawn. Stillness, resting, switching theme or hiding the page removes them.

In Pond, click or tap outside the controls to drop a ripple, even at rest. With stillness on (including the reduced-motion default), a brief static ring appears instead. Moon clouds drift only while a wake lock is held and stillness is off; hidden pages pause decorative motion.

Hours shifts its colors with the local time of day (navy night, yellow morning, sky-blue noon, orange-to-red sunset, plum dusk), easing continuously between them, with a sun or moon that crosses the sky and soft hills below. Text switches between black and white to stay readable. Its copy object is an hourglass that turns over when clicked.

The page displays local time, acquired session time, and locally saved daily and weekly totals. No installation or build step is required.

For a local web preview, if Python is already installed:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Then open `http://localhost:8000`. Public hosting should use HTTPS. Browser support, permissions and secure-context requirements still apply.

## Optional Windows script

Click the pond's rock, the zen theme's singing bowl, the moon theme's star or the hours theme's hourglass to copy a PowerShell keep-alive script. If copying is blocked, the script appears inline for manual copying.

Run it in a separate Windows PowerShell window; stop it with Ctrl+C. Use it only where your device or organization's policies permit it. Neither the page nor the script guarantees prevention of every policy-enforced lock or remote disconnect.

The script requires FullLanguage mode and permitted `WScript.Shell` COM automation. Restricted language modes stop with an explanation before the loop starts. COM construction or keypress errors also stop the script before any themed success message. If automation is blocked, use an approved environment or ask your administrator for assistance; do not change security policies to run it.

## Project files

- `index.html`: self-contained application with inline styles, scripts and SVG artwork.
- `PRODUCT.md`: product purpose, requirements and open decisions.
- `audit.md`: historical technical audit, annotated with the subsequent implementation pass.

Browser storage keys retain their original `nosleep-` prefix to preserve existing preferences and history.
