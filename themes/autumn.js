// Early Autumn: a pale handscroll meadow of grasses, a folded lotus leaf, a frog and the insects of September, after Qian Xuan.
(() => {
  const app = Stillwake;

  // A fixed seed, so the meadow grows the same way on every visit.
  let seed = 23;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const between = (low, high) => low + (high - low) * rnd();
  const n = value => Math.round(value * 10) / 10;

  const GRASS = ['#b99a58', '#a7ad86', '#cdb978', '#8f9a74', '#c9a46a', '#b4b58f', '#9aa27a'];
  const DARK = ['#3a3340', '#4f553f', '#2f2b38', '#5a5a4a'];

  // A tapering blade as a filled curve, rooted at (x, y) and bending toward its tip.
  function blade(x, y, tipX, tipY, width, colour, opacity = 1, bend = 0) {
    const cx = x + (tipX - x) * .35 + bend, cy = y + (tipY - y) * .55;
    return `<path d="M${n(x - width / 2)} ${n(y)}Q${n(cx - width * .3)} ${n(cy)} ${n(tipX)} ${n(tipY)}Q${n(cx + width * .3)} ${n(cy)} ${n(x + width / 2)} ${n(y)}Z" fill="${colour}" fill-opacity="${opacity}"/>`;
  }
  // A point a fraction t along the same curve, with its direction in degrees.
  function along(x, y, tipX, tipY, bend, t) {
    const cx = x + (tipX - x) * .35 + bend, cy = y + (tipY - y) * .55;
    const u = 1 - t;
    return {
      x: u * u * x + 2 * u * t * cx + t * t * tipX,
      y: u * u * y + 2 * u * t * cy + t * t * tipY,
      angle: Math.atan2(2 * u * (cy - y) + 2 * t * (tipY - cy), 2 * u * (cx - x) + 2 * t * (tipX - cx)) * 180 / Math.PI
    };
  }
  const seedHead = (x, y, colour) => {
    let head = '';
    for (let i = 0; i < 5; i++) {
      head += `<ellipse cx="${n(x + between(-3, 3))}" cy="${n(y + i * 5)}" rx="2.4" ry="4.2" transform="rotate(${n(between(-25, 25))} ${n(x)} ${n(y + i * 5)})" fill="${colour}"/>`;
    }
    return head;
  };

  // The fine grass that fills the width, thinning toward both edges so the cut at the viewport is soft.
  function bed() {
    let art = '';
    for (let i = 0; i < 74; i++) {
      const x = 10 + i * 19.2 + between(-8, 8);
      const edge = .4 + .6 * Math.sin(Math.PI * x / 1440);
      const height = between(46, 230) * edge;
      const tipX = x + between(-80, 80);
      const colour = GRASS[(i * 3) % GRASS.length];
      art += blade(x, 304, tipX, 304 - height, between(3, 8), colour, between(.4, .78), between(-18, 18));
      if (i % 9 === 4) art += seedHead(tipX, 304 - height, '#c6a35a');
    }
    return art;
  }

  // A low herb: a curved stem with pairs of leaflets that shrink toward the tip.
  function sprig(baseX, height, lean, colour, size = 1) {
    const baseY = 384, tipX = baseX + lean, tipY = baseY - height, bend = lean * .3;
    let art = `<path d="M${baseX} ${baseY}Q${n(baseX + lean * .2 + bend)} ${n(baseY - height * .55)} ${n(tipX)} ${n(tipY)}" fill="none" stroke="${colour}" stroke-width="2.2" stroke-linecap="round"/>`;
    for (let t = .22, side = 1; t < .97; t += .1, side = -side) {
      const { x, y, angle } = along(baseX, baseY, tipX, tipY, bend, t);
      const size2 = size * (1 - t * .55) * between(.85, 1.15);
      art += `<ellipse cx="${n(x + side * 9 * size2)}" cy="${n(y)}" rx="${n(11 * size2)}" ry="${n(4.8 * size2)}" transform="rotate(${n(angle + side * between(48, 72))} ${n(x)} ${n(y)})" fill="${colour}"/>`;
    }
    return art;
  }
  // A small plant of three-lobed leaves held low on thin stalks.
  function lobes(x, y, colour, size) {
    let art = '';
    for (const angle of [-48, 0, 46]) {
      art += `<ellipse cx="${n(x)}" cy="${n(y - 12 * size)}" rx="${n(5 * size)}" ry="${n(11 * size)}" transform="rotate(${angle} ${n(x)} ${n(y)})" fill="${colour}"/>`;
    }
    return art + `<path d="M${n(x)} ${n(y + 14)}V${n(y)}" stroke="${colour}" stroke-width="1.6"/>`;
  }
  function weeds() {
    let art = '';
    // Pale herbs behind, dark ones in front.
    [[70, 300, 26, '#c3c7a8', 1.25], [182, 330, -34, '#b6bc9c', 1.3], [300, 270, 30, '#c0c4a2', 1.15], [356, 190, -22, '#b9bd9a', 1]]
      .forEach(([x, h, lean, colour, size]) => { art += sprig(x, h, lean, colour, size); });
    [[40, 210, 18, DARK[3], 1], [120, 255, -24, DARK[1], 1.1], [238, 190, 30, DARK[0], 1], [322, 150, -16, DARK[2], .95], [392, 110, 10, DARK[1], .9]]
      .forEach(([x, h, lean, colour, size]) => { art += sprig(x, h, lean, colour, size); });
    [[84, 368, DARK[2], 1.1], [152, 372, DARK[0], .85], [214, 370, DARK[3], 1], [276, 374, DARK[0], 1.15], [344, 372, DARK[2], .9], [26, 376, DARK[3], .8]]
      .forEach(([x, y, colour, size]) => { art += lobes(x, y, colour, size); });
    return art;
  }

  // A cluster of tall blades with a slow sway; the first cluster carries a beetle clinging near one tip.
  function tall(count, base, spread, top, beetle) {
    let art = '', clung = '';
    for (let i = 0; i < count; i++) {
      const x = base + (i - count / 2) * spread + between(-6, 6);
      const tipX = x + between(-70, 70), tipY = between(top, top + 230);
      const bend = between(-28, 28), colour = GRASS[(i * 2 + 1) % GRASS.length];
      art += blade(x, 566, tipX, tipY, between(3, 6), colour, between(.55, .82), bend);
      if (i % 3 === 1) art += seedHead(tipX, tipY - 4, '#c6a35a');
      if (beetle && i === 2) {
        const { x: bx, y: by, angle } = along(x, 566, tipX, tipY, bend, .84);
        clung = `<g transform="translate(${n(bx)} ${n(by)}) rotate(${n(angle + 180)})">
          <path d="M-3 0L-9 -7M2 0L-1 -9M7 0L8 -8M-3 0L-9 7M2 0L-1 9M7 0L8 8" stroke="#1f1b24" stroke-width="1.1" fill="none"/>
          <ellipse cx="2" cy="0" rx="9" ry="5.2" fill="#1f1b24"/><ellipse cx="-8.5" cy="0" rx="3.2" ry="3" fill="#2a2430"/>
          <path d="M2 -4.6V4.6" stroke="#59526a" stroke-width=".8"/>
          <path d="M-11 -1.5L-18 -5M-11 1.5L-18 5" stroke="#1f1b24" stroke-width=".8" fill="none"/>
        </g>`;
      }
    }
    return art + clung;
  }

  // A folded lotus leaf: uneven facets from its stalk with a ragged, curling rim, then a smaller fold laid over the middle.
  function fan(hubX, hubY, radius, tones, from, to, count, patchy, shift) {
    const rim = [];
    let angle = from, r = between(.85, 1);
    for (let i = 0; i <= count; i++) {
      rim.push([hubX + Math.cos(angle * Math.PI / 180) * radius * r, hubY + Math.sin(angle * Math.PI / 180) * radius * r * .74]);
      angle += (to - from) / count * between(.55, 1.45);
      r = Math.min(1.06, Math.max(.6, r + between(-.2, .2) + (i % 7 === 3 ? -.18 : 0)));
    }
    let art = '';
    for (let i = 0; i < rim.length - 1; i++) {
      const tone = tones[(i * 5 + shift) % tones.length];
      art += `<path d="M${n(hubX)} ${n(hubY)}L${rim[i].map(n).join(' ')}L${rim[i + 1].map(n).join(' ')}Z" fill="${tone}" stroke="${tone}" stroke-width=".8" stroke-linejoin="round"/>`;
      if (i % 3 !== 1) art += `<path d="M${n(hubX)} ${n(hubY)}L${rim[i].map(n).join(' ')}" stroke="#2f3a3b" stroke-opacity=".4" stroke-width="1.2" fill="none"/>`;
    }
    art += `<path d="M${rim.map(point => point.map(n).join(' ')).join('L')}" stroke="#d6d9bd" stroke-opacity=".4" stroke-width="1.4" fill="none" stroke-linejoin="round"/>`;
    if (patchy) {
      for (let i = 0; i < 18; i++) {
        const [x, y] = rim[i % rim.length];
        art += `<ellipse cx="${n(hubX + (x - hubX) * between(.4, .92))}" cy="${n(hubY + (y - hubY) * between(.4, .92))}" rx="${n(between(3, 9))}" ry="${n(between(2, 5))}" fill="#7a5a30" fill-opacity="${n(between(.25, .5))}"/>`;
      }
    }
    return art;
  }  function lotus() {
    const ochre = ['#c3a463', '#b08d4f', '#d0b878', '#bf9a56', '#a98a4a'];
    const grey = ['#6c7b75', '#58675f', '#7d8a7f', '#3f4a4a', '#8a9684', '#4b5857', '#98a08a'];
    const pale = ['#9aa591', '#8a9684', '#a9b09a', '#7d8a7f'];
    return `<path d="M130 298Q116 322 124 346" stroke="#7b7348" stroke-width="5" fill="none"/>
      ${fan(130, 298, 130, ochre, 186, 356, 20, true, 2)}
      <path d="M326 316Q318 332 330 346" stroke="#5f6a55" stroke-width="6" fill="none"/>
      ${fan(326, 316, 214, grey, 176, 364, 26, false, 3)}
      ${fan(316, 306, 108, pale, 204, 336, 12, false, 1)}`;
  }
  const frog = `<path d="M70 52C86 38 106 50 104 70L114 76L94 78L64 74Z" fill="#6e7c3c" stroke="#2f3320" stroke-width=".9" stroke-linejoin="round"/>
    <path d="M14 62C14 44 32 30 58 30C86 30 106 46 108 66L102 76H22Z" fill="#8c9a4e" stroke="#2f3320" stroke-width="1" stroke-linejoin="round"/>
    <path d="M24 66C36 72 70 74 100 70L102 76H22Z" fill="#d7d2a0" fill-opacity=".8"/>
    <ellipse cx="52" cy="44" rx="7" ry="4.4" fill="#5b6a31"/><ellipse cx="74" cy="48" rx="8" ry="4.8" fill="#5b6a31"/><ellipse cx="90" cy="58" rx="5" ry="3.6" fill="#5b6a31"/>
    <ellipse cx="24" cy="40" rx="10" ry="9.5" fill="#8c9a4e" stroke="#2f3320" stroke-width="1"/>
    <circle cx="23" cy="38" r="4.6" fill="#e0d08a" stroke="#2f3320" stroke-width=".9"/><circle cx="22" cy="38" r="2.4" fill="#1d1a14"/>
    <path d="M10 52Q16 56 24 55" stroke="#2f3320" stroke-width="1" fill="none"/>
    <path d="M28 64L24 76H12L30 77" fill="#8c9a4e" stroke="#2f3320" stroke-width="1" stroke-linejoin="round"/>`;

  // The wings are a second element so they can shimmer on their own. Broad paddle wings splay out in an X, as in the scroll.
  function dragonfly(body, dark, wing, vein, tail = 190) {
    const paddle = (d, veins, mark) => `<path d="${d}"/><path d="${veins}" fill="none" stroke-opacity=".7"/><path d="${mark}" stroke="${dark}" stroke-width="2.2"/>`;
    const wings = `<g transform="translate(0 25)" fill="${wing}" stroke="${vein}" stroke-width="1" stroke-linejoin="round">
        ${paddle('M52 42C44 30 36 10 38 -14C54 -10 68 16 62 42Z', 'M54 40C48 26 42 6 39 -12M56 36C52 26 54 14 58 6', 'M38.5 -13L41 -8')}
        ${paddle('M62 42C70 26 84 6 106 -8C108 6 96 30 72 42Z', 'M64 40C74 26 90 10 105 -6M70 36C80 28 90 20 98 8', 'M104 -7L106 -2')}
        ${paddle('M52 48C56 66 64 92 66 108C80 102 74 68 64 48Z', 'M55 50C58 66 64 90 66 106M60 52C66 66 70 80 72 92', 'M66 106L69 101')}
        ${paddle('M62 48C72 66 92 86 108 98C110 86 96 64 74 48Z', 'M64 50C76 66 92 84 107 96M70 52C84 62 96 74 104 82', 'M106 96L108 90')}
      </g>`;
    let rings = '';
    for (let k = 0; k < 9; k++) rings += `M${72 + k * ((tail - 80) / 9)} ${25 + 42.6}v5`;
    return {
      body: `<svg viewBox="0 0 200 140"><g transform="translate(0 25)"><path d="M62 42.2Q120 43.4 ${tail} 44.2V45.8Q120 47 62 48.2Z" fill="${body}"/></g><path d="${rings}" stroke="${dark}" stroke-width="1.1"/>
        <g transform="translate(0 25)"><ellipse cx="54" cy="45" rx="14" ry="8.5" fill="${body}"/><ellipse cx="54" cy="45" rx="14" ry="8.5" fill="${dark}" fill-opacity=".25"/><circle cx="34" cy="45" r="6" fill="${body}"/>
        <circle cx="32" cy="40.2" r="4.2" fill="${dark}"/><circle cx="32" cy="49.8" r="4.2" fill="${dark}"/></g></svg>`,
      wings: `<svg viewBox="0 0 200 140">${wings}</svg>`
    };
  }  const flyer = (name, parts) => `<div class="ea-fly ea-fly-${name} ea-m"><div class="ea-tilt">${parts.body}<div class="ea-wings ea-m">${parts.wings}</div></div></div>`;

  // A grasshopper or katydid in profile, facing left, feet on y = 78.
  function hopper(body, wing, leg) {
    return `<svg viewBox="-14 -8 194 90">
      <path d="M22 32C10 16 0 8 -12 6M25 30C18 10 10 0 -2 -6" stroke="${leg}" stroke-width=".9" fill="none"/>
      <path d="M36 46L28 68L18 77M46 47L46 68L38 77" stroke="${leg}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M112 46L128 22L136 28L126 52Z" fill="${body}"/><path d="M128 28L156 66L162 77" stroke="${leg}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M32 34L62 30L142 44L152 52L128 54L62 48L34 47Z" fill="${body}"/>
      <path d="M40 34C80 20 132 30 166 54C124 54 72 50 44 42Z" fill="${wing}" fill-opacity=".92"/>
      <path d="M52 38C90 30 128 38 156 52" stroke="${leg}" stroke-opacity=".35" stroke-width=".8" fill="none"/>
      <ellipse cx="26" cy="38" rx="9" ry="7.4" fill="${body}"/><circle cx="22" cy="35" r="2" fill="#1d1a14"/>
    </svg>`;
  }

  const mothWing = mirror => `<g${mirror ? ' transform="translate(120 0) scale(-1 1)"' : ''} fill="#1f1a26"><path d="M60 42C40 14 12 18 8 34C6 48 28 56 60 46Z"/><path d="M60 46C40 56 26 76 38 80C52 82 58 62 60 52Z"/>
      <path d="M58 42C42 28 26 26 16 34M58 46C44 50 30 56 24 52M56 50C48 58 44 68 42 76" stroke="#6b6578" stroke-width=".9" fill="none"/>
      <circle cx="20" cy="36" r="1.6" fill="#d8d0e0"/><circle cx="28" cy="31" r="1.3" fill="#d8d0e0"/></g>`;
  const moth = `<svg viewBox="0 0 120 90">
    ${mothWing(false)}${mothWing(true)}
    <ellipse cx="60" cy="50" rx="3.2" ry="17" fill="#2a2430"/><path d="M58 33C54 24 50 20 46 18M62 33C66 24 70 20 74 18" stroke="#2a2430" stroke-width="1" fill="none"/>
  </svg>`;
  const bee = `<svg viewBox="0 0 60 40">
    <ellipse cx="20" cy="14" rx="11" ry="6" fill="#dfe6e8" fill-opacity=".7" stroke="#8a969a" stroke-width=".6" transform="rotate(-22 20 14)"/>
    <ellipse cx="32" cy="12" rx="11" ry="5.6" fill="#dfe6e8" fill-opacity=".7" stroke="#8a969a" stroke-width=".6" transform="rotate(-8 32 12)"/>
    <ellipse cx="28" cy="25" rx="15" ry="9" fill="#d9a441"/><path d="M24 17V33M31 17.5V32.5M38 19V31" stroke="#2a2018" stroke-width="3.2"/>
    <circle cx="10" cy="25" r="5.6" fill="#2a2018"/><path d="M6 20L2 15M9 19L7 13" stroke="#2a2018" stroke-width=".9"/>
  </svg>`;

  // Faint ink on the paper: wet washes, thin grey reeds and a few specks, laid down before any plant, as on the scroll.
  function washes() {
    let art = '';
    for (let i = 0; i < 16; i++) {
      const x = between(20, 980), y = between(120, 560), rise = between(140, 340), lean = between(-90, 90);
      const d = `M${n(x)} ${n(y)}Q${n(x + lean * .7)} ${n(y - rise * .5)} ${n(x + lean)} ${n(y - rise)}`;
      art += `<path d="${d}" stroke="#6f7968" stroke-opacity=".07" stroke-width="${n(between(6, 12))}" stroke-linecap="round" fill="none" vector-effect="non-scaling-stroke"/>`
        + `<path d="${d}" stroke="#7b8473" stroke-opacity="${n(between(.22, .42))}" stroke-width="1" stroke-linecap="round" fill="none" vector-effect="non-scaling-stroke"/>`;
    }
    for (let i = 0; i < 14; i++) {
      const x = between(30, 970), y = between(260, 580), rx = between(24, 70), ry = between(3, 8), angle = between(-65, 65);
      art += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" transform="rotate(${n(angle)} ${n(x)} ${n(y)})" fill="${i % 3 ? '#6e7a68' : '#4b4a42'}" fill-opacity="${n(between(.05, .11))}"/>`
        + `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx * .55)}" ry="${n(ry * .45)}" transform="rotate(${n(angle)} ${n(x)} ${n(y)})" fill="#3f3d38" fill-opacity="${n(between(.04, .09))}"/>`;
    }
    for (let i = 0; i < 26; i++) {
      const x = between(20, 980), y = between(30, 420), s = between(2, 4.5);
      art += `<path d="M${n(x - s)} ${n(y)}H${n(x + s)}M${n(x)} ${n(y - s)}V${n(y + s)}M${n(x - s * .7)} ${n(y - s * .7)}L${n(x + s * .7)} ${n(y + s * .7)}M${n(x - s * .7)} ${n(y + s * .7)}L${n(x + s * .7)} ${n(y - s * .7)}" stroke="#7b8473" stroke-opacity="${n(between(.25, .5))}" stroke-width=".8" fill="none" vector-effect="non-scaling-stroke"/>`;
    }
    return art;
  }
  const red = dragonfly('#c8432f', '#7d2418', 'rgba(238,150,118,.5)', '#a8402e', 188);
  const blue = dragonfly('#8a9aa0', '#4f5f66', 'rgba(192,198,228,.55)', '#7f8aa8', 174);
  const orange = dragonfly('#d08a45', '#8a5424', 'rgba(228,176,102,.5)', '#a87238', 182);

  app.theme('autumn', {
    catalog: { group: 'Living landscapes', brief: 'An early autumn meadow with warm light and hovering dragonflies.', colors: ['#f4ecd4', '#a87238', '#8a9aa0'] },
    copy: {
      line: 'Early autumn. Still awake at $(Get-Date -Format T)',
      ok: 'The meadow is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The dragonfly flew off. Copy it by hand:',
      label: 'A dragonfly: open settings'
    },
    markup: {
      scene: `<div id="autumn-scene" class="scene" aria-hidden="true">
        <div class="ea-paper"></div>
        <svg class="ea-washes" viewBox="0 0 1000 600" preserveAspectRatio="none">${washes()}</svg>
        <svg class="ea-bed" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice">${bed()}</svg>
        <svg class="ea-weeds" viewBox="0 0 420 384">${weeds()}</svg>
        <div class="ea-sway ea-sway-1 ea-m"><svg viewBox="0 0 260 570">${tall(7, 128, 15, -10, true)}</svg></div>
        <div class="ea-sway ea-sway-2 ea-m"><svg viewBox="0 0 260 570">${tall(6, 130, 17, 80, false)}</svg></div>
        <div class="ea-sway ea-sway-3 ea-m"><svg viewBox="0 0 260 570">${tall(8, 126, 13, 0, false)}</svg></div>
        <div class="ea-lotus"><svg viewBox="0 0 560 348">${lotus()}</svg><div class="ea-frog ea-m"><svg viewBox="0 0 120 90"><ellipse cx="62" cy="77" rx="54" ry="5" fill="#1f2a26" fill-opacity=".3"/>${frog}</svg></div></div>
        <div class="ea-ground"></div>
        <div class="ea-hopper ea-hopper-a ea-m">${hopper('#c9a45c', '#dcc384', '#8a6a34')}</div>
        <div class="ea-hopper ea-hopper-katydid ea-m">${hopper('#7fa443', '#95bd55', '#5c7a2c')}</div>
        <div class="ea-moth ea-m"><div class="ea-flap ea-m">${moth}</div></div>
        <div class="ea-bee ea-m">${bee}</div>
        ${flyer('red', red)}${flyer('blue', blue)}${flyer('orange', orange)}
        <div class="ea-rest"></div>
      </div>`,
      art: `<svg class="art art-autumn" viewBox="0 0 64 44" aria-hidden="true">
        <path d="M17 22H55M12 22H17" fill="none" stroke-width="2.4" stroke-linecap="round"/><circle cx="13" cy="22" r="3.2" fill="none" stroke-width="1.8"/>
        <path d="M24 21C22 12 28 6 38 5C40 10 34 17 28 21M30 21C32 14 40 9 48 10C48 14 42 19 34 21M24 23C22 32 28 38 38 39C40 34 34 27 28 23M30 23C32 30 40 35 48 34C48 30 42 25 34 23" fill="none" stroke-width="1.7" stroke-linejoin="round"/>
      </svg>`
    }
  });
})();
