// Windmill: an ink drawing on yellow paper of one mill, black soil and a knight with a lance.
(() => {
  const app = Stillwake;
  const INK = '#17130b';
  const PAPER = '#efdc96';

  // A fixed seed, so the hand wobbles the same way on every visit.
  let seed = 41;
  const jitter = amount => {
    seed = (seed * 48271) % 2147483647;
    return (seed / 2147483647 - .5) * 2 * amount;
  };
  // A polyline redrawn as a slightly unsteady pen would draw it.
  function wobble(points, amount = 1.4, close = false) {
    const all = close ? [...points, points[0]] : points;
    let d = `M${all[0][0]} ${all[0][1]}`;
    for (let i = 1; i < all.length; i++) {
      const [px, py] = all[i - 1], [x, y] = all[i];
      const steps = Math.max(1, Math.round(Math.hypot(x - px, y - py) / 34));
      for (let step = 1; step <= steps; step++) {
        const at = t => [px + (x - px) * t, py + (y - py) * t];
        const [mx, my] = at((step - .5) / steps);
        const [ex, ey] = at(step / steps);
        const end = step === steps ? [ex, ey] : [ex + jitter(amount), ey + jitter(amount)];
        d += `Q${(mx + jitter(amount * 2)).toFixed(1)} ${(my + jitter(amount * 2)).toFixed(1)} ${end[0].toFixed(1)} ${end[1].toFixed(1)}`;
      }
    }
    return close ? `${d}Z` : d;
  }
  const line = (points, width = 3) =>
    `<path d="${wobble(points)}" fill="none" stroke="${INK}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const shape = (points, fill = PAPER, width = 3) =>
    `<path d="${wobble(points, 1.2, true)}" fill="${fill}" stroke="${INK}" stroke-width="${width}" stroke-linejoin="round"/>`;

  function tower() {
    let art = shape([[112, 518], [146, 218], [254, 218], [292, 518]], PAPER, 4);
    // Shading strokes down the right-hand side.
    for (let y = 250; y < 505; y += 17) {
      const edge = 254 + (y - 218) * .127;
      art += line([[edge - 30 - jitter(8), y + 9], [edge - 7, y - 4]], 1.6);
    }
    // Stone courses, the door and two small windows.
    for (const [x, y] of [[152, 262], [134, 340], [160, 352], [140, 436], [126, 492], [214, 474], [178, 300]]) {
      art += line([[x, y], [x + 24, y + 1]], 2);
    }
    art += shape([[176, 518], [178, 458], [190, 442], [208, 442], [220, 458], [222, 518]], INK);
    art += shape([[188, 290], [190, 266], [200, 258], [210, 267], [211, 290]], INK);
    art += shape([[212, 390], [214, 368], [230, 368], [230, 390]], INK);
    // A patched conical roof.
    art += shape([[132, 224], [158, 176], [196, 128], [206, 130], [240, 178], [270, 222], [232, 214], [200, 222], [164, 215]], PAPER, 4);
    art += line([[196, 130], [176, 212]], 2) + line([[204, 134], [226, 212]], 2) + line([[199, 140], [202, 214]], 2);
    art += line([[198, 128], [200, 104]], 3) + shape([[200, 105], [226, 110], [200, 119]], INK);
    return art;
  }

  // One arm pointing straight up from the hub at (200, 190), with its lattice and torn cloth.
  function arm(turn) {
    let art = line([[200, 190], [202, 8]], 5);
    art += line([[203, 160], [246, 154], [240, 14], [203, 18]], 3);
    for (let y = 40; y < 150; y += 22) art += line([[202, y], [243, y - 4]], 1.8);
    art += line([[223, 20], [225, 156]], 1.8);
    art += shape([[204, 42], [238, 38], [237, 80], [228, 72], [222, 96], [214, 88], [204, 102]], PAPER, 2);
    return `<g transform="rotate(${turn} 200 190)">${art}</g>`;
  }
  const sails = () => `${[32, 122, 212, 302].map(arm).join('')}
    <circle cx="200" cy="190" r="13" fill="${INK}"/><circle cx="200" cy="190" r="4" fill="${PAPER}"/>`;

  // Rocinante, all knees and ribs, and her rider, facing the mill. Hooves rest on y = 340.
  function knight() {
    let art = '';
    // Far legs first.
    art += line([[104, 240], [88, 286], [96, 338]], 5) + line([[206, 238], [214, 288], [204, 338]], 5);
    // Tail.
    art += line([[86, 196], [62, 214], [52, 258]], 3) + line([[86, 198], [66, 228], [68, 272]], 2.4) + line([[86, 200], [56, 232], [40, 262]], 2);
    // Body, neck and lowered head.
    art += shape([[86, 194], [112, 180], [150, 194], [196, 186], [232, 168], [258, 134], [272, 128], [276, 114], [282, 130], [296, 138], [322, 192], [312, 206], [296, 200], [276, 168], [262, 172], [244, 212], [222, 242], [176, 250], [128, 246], [94, 236], [82, 216]], PAPER, 3.6);
    art += line([[136, 214], [130, 232]], 1.8) + line([[150, 214], [146, 236]], 1.8) + line([[164, 216], [162, 236]], 1.8);
    // Mane, eye and bridle.
    for (const [x, y] of [[258, 134], [248, 146], [240, 158], [230, 168], [218, 176]]) art += line([[x, y], [x - 14, y - 5]], 2);
    art += `<circle cx="291" cy="156" r="2.8" fill="${INK}"/>`;
    art += line([[302, 196], [318, 178]], 2) + line([[300, 196], [236, 176], [176, 150]], 1.8);
    // Near legs.
    art += line([[112, 238], [128, 284], [116, 338]], 6) + line([[222, 232], [244, 280], [240, 338]], 6);
    for (const x of [96, 116, 204, 240]) art += shape([[x - 8, 340], [x - 4, 330], [x + 6, 330], [x + 10, 340]], INK, 2);
    // Saddle cloth.
    art += shape([[128, 186], [190, 190], [184, 222], [134, 218]], PAPER, 2.4) + line([[136, 210], [182, 214]], 1.6);
    // The lance, raised and reaching toward the sails.
    art += line([[150, 196], [252, -14]], 4.4);
    art += shape([[249, -12], [262, -40], [260, -8]], INK, 2);
    art += shape([[239, 14], [276, 18], [252, 28], [266, 40], [228, 38]], PAPER, 2.4);
    // Rider: a long leg with a spur, a thin breastplate, a small shield.
    art += line([[152, 186], [186, 204], [176, 252], [194, 258]], 6) + line([[174, 252], [164, 248]], 2);
    art += shape([[136, 186], [134, 128], [150, 108], [168, 116], [172, 150], [166, 188]], PAPER, 3.4);
    art += line([[138, 146], [168, 150]], 2) + line([[152, 112], [152, 186]], 1.6);
    art += line([[146, 122], [170, 148], [194, 124]], 6) + `<circle cx="195" cy="118" r="6" fill="${INK}"/>`;
    art += shape([[118, 122], [146, 128], [144, 160], [130, 176], [116, 156]], PAPER, 3) + line([[131, 126], [130, 172]], 1.6) + line([[118, 144], [144, 146]], 1.6);
    // Head, moustache, pointed beard and the barber's basin.
    art += shape([[145, 78], [164, 76], [172, 90], [166, 104], [150, 106], [144, 94]], PAPER, 2.8);
    art += `<circle cx="162" cy="86" r="2.2" fill="${INK}"/>`;
    art += line([[158, 97], [176, 94], [186, 100]], 2.4) + shape([[154, 101], [168, 101], [170, 122]], INK, 2);
    art += shape([[122, 78], [142, 74], [146, 58], [160, 54], [172, 62], [174, 74], [194, 72], [172, 82], [144, 82]], PAPER, 3.2);
    art += line([[122, 79], [112, 76]], 2.4);
    return art;
  }

  // Loose blades here and there, placed across a 1440 wide strip.
  const tufts = [[70, 24], [330, 17], [545, 12], [880, 22], [1105, 14], [1365, 19]].map(([x, height]) =>
    line([[x, 40], [x - 6, 40 - height]], 2.6) + line([[x + 4, 40], [x + 6, 34 - height]], 2.6) + line([[x + 8, 40], [x + 17, 43 - height]], 2.6)).join('');

  function followFooter() {
    const scene = document.getElementById('windmill-scene');
    const footer = document.querySelector('footer');
    // The soil reaches the top of the footer, so its text always sits on black.
    function layout() {
      if (!app.state('windmill').active) return;
      const room = innerHeight - (footer.getBoundingClientRect().top + scrollY) + 8;
      scene.style.setProperty('--wm-ground', `${Math.round(Math.max(24, Math.min(room, innerHeight * .42)))}px`);
    }
    addEventListener('resize', layout);
    const resized = new ResizeObserver(layout);
    document.querySelectorAll('header, main, footer').forEach(element => resized.observe(element));
    new MutationObserver(layout).observe(document.documentElement, { attributeFilter: ['data-theme'] });
    layout();
  }

  app.theme('windmill', {
    catalog: { group: 'Ink & paint', brief: 'A leaning mill and a wandering knight, inked on yellow paper.', colors: ['#f5e6ac', '#7a3c07', '#17130b'] },
    copy: {
      line: 'Tilting at windmills. Still awake at $(Get-Date -Format T)',
      ok: 'The charge is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The lance missed. Copy it by hand:',
      label: 'A windmill: open settings'
    },
    markup: {
      scene: `<div id="windmill-scene" class="scene" aria-hidden="true">
        <div class="wm-mill">
          <svg viewBox="0 0 400 520">${tower()}</svg>
          <div class="wm-sails"><svg viewBox="0 0 400 520">${sails()}</svg></div>
        </div>
        <div class="wm-knight"><svg viewBox="30 -44 310 384">${knight()}</svg></div>
        <svg class="wm-tufts" viewBox="0 0 1440 40" preserveAspectRatio="xMidYMax slice">${tufts}</svg>
        <div class="wm-ground"></div>
      </div>`,
      art: `<svg class="art art-windmill" viewBox="0 0 64 44" aria-hidden="true">
        <path d="M24 42L28 21H37L41 42M26 21L32 13L39 21" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M32 19L18 6M32 19L45 5M32 19L46 32M32 19L19 33M18 6L24 3L34 16M45 5L49 11L36 21M46 32L40 36L30 22M19 33L15 27L28 17" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`
    },
    ready: followFooter
  });
})();
