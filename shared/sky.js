// The time-of-day sky: themes with a `sky` palette share its colours, readable ink,
// sun and moon position, stars and the full-day preview.
(() => {
  const app = Stillwake;
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const luminance = color => color.map(v => v / 255)
    .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
    .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
  const charcoal = '#26231d', ivory = '#fff8ee';
  const charcoalLight = luminance(rgb(charcoal)), ivoryLight = luminance(rgb(ivory));
  const smooth = t => {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  };
  const set = (name, value) => document.body.style.setProperty(name, value);
  const setColor = (name, color) => set(name, `rgb(${color.join(',')})`);

  // `sky` is a theme's { palette, tint?, layers?, finish? }. Palette rows are [hour, top, bottom, awake glow].
  function paint(sky, now) {
    // Only time-based skies read --h-*, and writing them on body restyles every element.
    if (!sky) return;
    const { palette } = sky;
    const tint = sky.tint?.() || [0, 0, 0];
    const h = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600 + now.getMilliseconds() / 36e5;
    const i = palette.findIndex((p, k) => h < palette[k + 1][0]);
    const a = palette[i], b = palette[i + 1], t = smooth((h - a[0]) / (b[0] - a[0]));
    const colours = ['bg1', 'bg2', 'glow'].map((name, k) => {
      const from = rgb(a[k + 1]), to = rgb(b[k + 1]);
      const color = from.map((v, c) => Math.max(0, Math.min(255, v + (to[c] - v) * t + tint[c])));
      setColor(`--h-${name}`, color);
      return color;
    });
    const lights = colours.map(luminance);
    // Extra scene layers drawn behind text count towards the contrast too.
    sky.layers?.({ colours, lights, luminance, smooth }).forEach(([name, color]) => {
      setColor(name, color);
      lights.push(luminance(color));
    });
    // Bright hours need dark text: keep whichever contrasts better with the whole background.
    const blackContrast = (Math.min(...lights) + .05) / .05;
    const whiteContrast = 1.05 / (Math.max(...lights) + .05);
    const dark = blackContrast > whiteContrast;
    const softContrast = dark ? (Math.min(...lights) + .05) / (charcoalLight + .05) :
      (ivoryLight + .05) / (Math.max(...lights) + .05);
    const ink = softContrast >= 4.5 ? (dark ? charcoal : ivory) : (dark ? '#000' : '#fff');
    set('--h-ink', ink);
    set('--h-scheme', dark ? 'light' : 'dark');
    set('--h-control', dark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.06)');
    // Fade the hills through neutral as the readable foreground changes.
    const shade = smooth(Math.abs(blackContrast - whiteContrast) / 4);
    set('--h-shade', dark ? `rgba(255,255,255,${.3 * shade})` : `rgba(0,0,0,${.16 * shade})`);
    sky.finish?.({ colours, dark, shade, rgb }).forEach(([name, color]) => setColor(name, color));
    const starlight = h < 6 ? 1 - smooth(h - 5) : smooth(h - 19);
    set('--h-stars', starlight);
    set('--h-birds', smooth(h - 6) * (1 - smooth(h - 18)));
    // The sun (6:00 to 19:00), then the moon, arcs from left to right.
    const day = h >= 6 && h < 19;
    const travelled = day ? (h - 6) / 13 : ((h + 5) % 24) / 11;
    set('--h-sun-x', `${8 + travelled * 84}%`);
    set('--h-sun-y', `${44 - Math.sin(travelled * Math.PI) * 30}%`);
  }

  // Easter egg: clicking a time-based sky's sun or moon previews one full day.
  const PREVIEW_MS = 48000;
  const skyBtn = document.getElementById('sky-preview');
  let preview = null;
  function shownTime() {
    if (!preview) return new Date();
    const progress = Math.min(1, (performance.now() - preview.began) / PREVIEW_MS);
    return new Date(preview.from + progress * 864e5);
  }
  function stepPreview() {
    if (performance.now() - preview.began >= PREVIEW_MS) return stopPreview();
    app.refresh();
    preview.frame = requestAnimationFrame(stepPreview);
  }
  function stopPreview() {
    if (!preview) return;
    cancelAnimationFrame(preview.frame);
    preview = null;
    skyBtn.setAttribute('aria-pressed', 'false');
    app.refresh();
  }
  skyBtn.addEventListener('click', () => {
    if (preview) return stopPreview();
    preview = { from: Date.now(), began: performance.now() };
    skyBtn.setAttribute('aria-pressed', 'true');
    stepPreview();
  });

  // Stars are made when a theme with `stars` is awake and moving, and removed otherwise.
  const stars = document.getElementById('hours-stars');
  const isNight = now => now.getHours() < 6 || now.getHours() >= 19;
  function sync(state) {
    stars.classList.toggle('night', isNight(state.now));
    if (state.stars && state.awake && !state.hidden && state.gentle && state.scenery) {
      if (!stars.childElementCount) {
        for (let i = 0; i < 32; i++) {
          const star = document.createElement('i');
          star.className = 'sky-star';
          star.style.left = `${app.random(3, 97)}%`;
          star.style.top = `${app.random(3, 62)}%`;
          star.style.setProperty('--size', `${app.random(1, 2.4)}px`);
          star.style.setProperty('--duration', `${app.random(5, 11)}s`);
          star.style.setProperty('--delay', `${-app.random(0, 11)}s`);
          stars.append(star);
        }
      }
    } else stars.replaceChildren();
  }

  app.sky = { paint, shownTime, stopPreview, sync, isNight };
})();
