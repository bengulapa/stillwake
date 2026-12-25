// Impression: an SVG redraw of the composition of Monet's "Impression, Sunrise" (1872).
(() => {
  const app = Stillwake;
  const HORIZON = 505;
  const SUN = { x: 590, y: 392, r: 31 };

  // A fixed seed, so every visit paints the same morning.
  let seed = 1872;
  const random = (from, to) => {
    seed = (seed * 48271) % 2147483647;
    return from + seed / 2147483647 * (to - from);
  };
  const n = value => value.toFixed(1);

  // Many short marks of one colour, as a single path.
  function strokes(count, colour, opacity, width, mark) {
    let d = '';
    for (let i = 0; i < count; i++) {
      const [x, y, length, rise] = mark(i / count);
      d += `M${n(x)} ${n(y)}q${n(length / 2)} ${n(rise + random(-3, 3))} ${n(length)} ${n(random(-2, 2))}`;
    }
    return `<path d="${d}" fill="none" stroke="${colour}" stroke-opacity="${opacity}" stroke-width="${width}" stroke-linecap="round"/>`;
  }

  const sheet = body => `<svg viewBox="0 0 1440 900" preserveAspectRatio="none">${body}</svg>`;

  function sky() {
    let art = `<defs>
        <linearGradient id="im-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#b9c7d0"/><stop offset=".55" stop-color="#b4bfc6"/><stop offset=".8" stop-color="#c3bcbb"/><stop offset="1" stop-color="#a9b8c0"/>
        </linearGradient>
        <linearGradient id="im-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#a3b3bb"/><stop offset=".5" stop-color="#93a9b2"/><stop offset="1" stop-color="#8fa3ac"/>
        </linearGradient>
      </defs>
      <rect width="1440" height="${HORIZON + 20}" fill="url(#im-sky)"/>
      <rect y="${HORIZON}" width="1440" height="${900 - HORIZON}" fill="url(#im-water)"/>`;
    const high = () => [random(-60, 1440), random(0, HORIZON - 40), random(40, 150), random(-14, 4)];
    art += strokes(150, '#8fa5b6', .2, 13, high);
    art += strokes(120, '#d3dade', .26, 11, high);
    art += strokes(70, '#a7a3b4', .2, 9, high);
    // Warm cloud around the sun.
    const warm = () => [random(330, 900), random(260, HORIZON - 30), random(30, 100), random(-12, 2)];
    art += strokes(55, '#dfa98d', .3, 9, warm);
    art += strokes(30, '#e5bfa6', .34, 7, warm);
    // Water: broad marks far off, then shorter and darker toward the viewer.
    const water = (from, to, long) => () => {
      const y = random(from, to);
      return [random(-40, 1440), y, random(14, long) * (.5 + (y - HORIZON) / 420), random(-2, 2)];
    };
    art += strokes(260, '#7991a0', .3, 4, water(HORIZON + 6, 900, 70));
    art += strokes(220, '#c2ced3', .34, 3, water(HORIZON + 4, 880, 60));
    art += strokes(130, '#5f7886', .26, 5, water(640, 900, 56));
    art += strokes(70, '#c9ab9f', .34, 3.4, () => [random(440, 760), random(HORIZON + 6, 640), random(14, 46), 0]);
    return art;
  }

  // Ships to the left, cranes and chimneys to the right, all lost in the haze.
  function harbour() {
    const ink = '#3f5a72';
    let art = `<g stroke="${ink}" fill="none" stroke-linecap="round">`;
    for (const [x, top, o] of [[92, 318, .34], [156, 268, .5], [214, 340, .3], [288, 296, .42], [346, 372, .28], [430, 420, .24]]) {
      art += `<g opacity="${o}"><path d="M${x} ${HORIZON}L${x + 3} ${top}" stroke-width="4"/>
        <path d="M${x - 20} ${top + 42}h46M${x - 28} ${top + 92}h62" stroke-width="2.4"/>
        <path d="M${x + 3} ${top}L${x - 40} ${HORIZON - 6}M${x + 3} ${top}L${x + 46} ${HORIZON - 6}" stroke-width="1"/>
        <path d="M${x - 46} ${HORIZON - 8}q48 6 98 -2l-14 16h-68z" fill="${ink}" stroke="none"/></g>`;
    }
    for (const [x, top, reach, o] of [[905, 372, 64, .26], [1018, 322, -78, .4], [1120, 354, 86, .34], [1262, 300, -70, .3]]) {
      art += `<g opacity="${o}"><path d="M${x} ${HORIZON}L${x + 6} ${top}M${x + 18} ${HORIZON}L${x + 8} ${top}" stroke-width="3.4"/>
        <path d="M${x + 7} ${top + 26}l${reach} -34M${x + 7} ${top}l${reach} -8" stroke-width="2.4"/>
        <path d="M${x + 7 + reach} ${top - 8}v62" stroke-width="1"/></g>`;
    }
    for (const [x, top, o] of [[1190, 360, .32], [1228, 396, .26], [1336, 342, .36], [1372, 388, .24]]) {
      art += `<g opacity="${o}"><path d="M${x} ${HORIZON}V${top}" stroke-width="8"/></g>`;
    }
    art += '</g>';
    for (const [x, y] of [[1190, 354], [1336, 336], [1018, 300]]) {
      art += strokes(16, '#7b8b9c', .26, 9, t => [x + t * 120 + random(-10, 10), y - t * 74 + random(-9, 9), random(16, 40), -6]);
    }
    // A low, uneven shore.
    art += strokes(130, '#587085', .26, 8, () => [random(-30, 1440), HORIZON + random(-9, 3), random(16, 60), random(-3, 1)]);
    // Broken reflections of the masts and cranes.
    for (const x of [92, 156, 288, 1018, 1120, 1190, 1336]) {
      art += strokes(14, '#55708a', .34, 3.4, t => [x - 9 + random(-7, 7), HORIZON + 10 + t * 150, random(8, 24), 0]);
    }
    return art;
  }

  const sunDisc = (colour, opacity) => `<circle cx="${SUN.x}" cy="${SUN.y}" r="${SUN.r}" fill="${colour}" opacity="${opacity}"/>`
    + strokes(16, colour, opacity * .8, 4, () => [SUN.x + random(-26, 4), SUN.y + random(-22, 22), random(12, 26), 0]);

  // The awake sun: a soft halo and a hotter disc, laid over the dim one.
  const glow = () => `<defs><radialGradient id="im-halo">
      <stop offset="0" stop-color="#ff8a3c" stop-opacity=".62"/><stop offset=".45" stop-color="#ff9a55" stop-opacity=".24"/><stop offset="1" stop-color="#ffab6b" stop-opacity="0"/>
    </radialGradient></defs>
    <circle cx="${SUN.x}" cy="${SUN.y}" r="190" fill="url(#im-halo)"/>${sunDisc('#ff5a1f', 1)}
    ${strokes(44, '#f98a4b', .5, 6, () => [random(420, 760), random(352, 444), random(20, 64), random(-6, 2)])}`;

  // One static arrangement of the sun's broken reflection, in its own 200 x 340 box.
  function glint() {
    let art = '';
    for (let y = 8; y < 330; y += random(9, 17)) {
      const spread = 6 + y * .11;
      const width = random(18, 58) * (1 - y / 620);
      art += `<path d="M${n(100 + random(-spread, spread) - width / 2)} ${n(y)}q${n(width / 2)} ${n(random(-3, 3))} ${n(width)} 0" fill="none" stroke="${y % 3 < 1 ? '#f7a15f' : '#ee5a24'}" stroke-width="${n(random(3.4, 7))}" stroke-linecap="round" stroke-opacity="${n(1 - y / 520)}"/>`;
    }
    return `<svg viewBox="0 0 200 340">${art}</svg>`;
  }

  // A rowboat and two figures, drawn facing left in a 220 x 130 box.
  function boat() {
    return `<svg viewBox="0 0 220 130">
      <path d="M12 76Q40 82 92 82Q160 82 208 70Q186 98 140 100L66 100Q34 96 12 76Z" fill="#1f3040"/>
      <path d="M80 84Q84 62 94 50L90 44Q96 36 108 42Q114 50 106 60Q108 72 116 82Z" fill="#1f3040"/><circle cx="92" cy="33" r="8" fill="#1f3040"/>
      <path d="M146 80Q138 66 146 56Q156 48 166 58Q174 68 170 80Z" fill="#243647"/><circle cx="149" cy="47" r="7" fill="#243647"/>
      <path d="M98 52L44 112M152 66L196 104" stroke="#1f3040" stroke-width="3.4" stroke-linecap="round" fill="none"/>
      <path d="M36 106q22 -3 44 1M70 112q34 3 70 -1M104 120q22 2 40 -1M176 108q14 1 28 -1" stroke="#2c4356" stroke-opacity=".5" stroke-width="4" stroke-linecap="round" fill="none"/>
    </svg>`;
  }

  app.theme('impression', {
    copy: {
      line: 'First light on the harbour. Still awake at $(Get-Date -Format T)',
      ok: 'The sunrise is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The mist hid it. Copy it by hand:',
      label: 'A small sunrise: open settings'
    },
    markup: {
      scene: `<div id="impression-scene" class="scene" aria-hidden="true" data-wallpaper="lean">
        <div class="im-sheet">
          <div class="im-plane">${sheet(sky() + harbour() + sunDisc('#dd7a52', .82))}</div>
          <div class="im-plane im-glow">${sheet(glow())}</div>
          <div class="im-mist"></div><div class="im-mist im-mist-low"></div>
          <div class="im-reflection">${[0, 1, 2].map(() => `<div class="im-glint">${glint()}</div>`).join('')}</div>
          <div class="im-boat im-boat-far">${boat()}</div>
          <div class="im-boat im-boat-mid">${boat()}</div>
          <div class="im-boat im-boat-near">${boat()}</div>
        </div>
      </div>`,
      art: `<svg class="art art-impression" viewBox="0 0 64 44" aria-hidden="true">
        <circle cx="30" cy="12" r="8" fill="#e8622c"/>
        <path d="M24 25h13M27 30h8M25 35h5M33 35h4" stroke="#e8622c" stroke-width="2.4" stroke-linecap="round" fill="none"/>
        <path d="M38 33q8 2 22 -1q-4 8 -11 8h-6q-4 -2 -5 -7Z" fill="#1f3040"/><path d="M48 33v-8" stroke="#1f3040" stroke-width="3" stroke-linecap="round"/>
      </svg>`
    }
  });
})();
