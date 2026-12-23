# Stillwake

A calm browser-based screen keep-awake tool, with pond and zen themes.

## Use

Open `index.html` in a supported browser and press **rest** to request a screen wake lock. The button reads **awake** only while a lock is held. Keep the page visible; browsers can release the lock when the page is hidden or power conditions change.

**Stillness on** pauses decorative motion without releasing the wake lock. **Stillness off** enables gentle animation. The default follows the system's reduced-motion preference.

The page displays local time, acquired session time, and locally saved daily and weekly totals. No installation or build step is required.

For a local web preview, if Python is already installed:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Then open `http://localhost:8000`. Public hosting should use HTTPS. Browser support, permissions and secure-context requirements still apply.

## Optional Windows script

Click the pond's rock or the zen theme's singing bowl to copy a PowerShell keep-alive script. If copying is blocked, the script appears inline for manual copying.

Run it in a separate Windows PowerShell window; stop it with Ctrl+C. Use it only where your device or organization's policies permit it. Neither the page nor the script guarantees prevention of every policy-enforced lock or remote disconnect.

## Project files

- `index.html`: self-contained application with inline styles, scripts and SVG artwork.
- `PRODUCT.md`: product purpose, requirements and open decisions.
- `audit.md`: historical technical audit, annotated with the subsequent implementation pass.

Browser storage keys retain their original `nosleep-` prefix to preserve existing preferences and history.
