// Satoyama: a spring hillside village in ink and light colour, brushed here from generated strokes.
(() => {
  // Every plane is drawn twice from the same brushwork: a grey ink wash, and a coloured painting
  // that fades in over it while the screen is held awake.
  const WASH = {
    id: 'w', bloom: false,
    mountain: '#85877f', cedarFar: '#6e716a', hill: '#b4b3a2', slope: '#aaa998', path: '#d9d5c6',
    thatch: '#8b877b', thatchShade: '#605d54', wall: '#d8d4c7', ink: '#3b3a35',
    leaf: ['#9d9d90', '#7d7e73', '#5b5d55'], dark: ['#77796f', '#51544c', '#32352f'],
    water: '#cbc6b5', ripple: '#8f8b7d', rock: '#a5a294', bamboo: '#e4e1d5',
    white: '#f3f0e6', red: '#77665f', petal: '#d9d4c8',
    coat: '#4c5052', legging: '#dedad0', skin: '#c6bdb0', horse: '#615c53', pack: '#8d887c'
  };
  const PAINT = {
    id: 'p', bloom: true,
    mountain: '#7e8b86', cedarFar: '#5d706c', hill: '#aebb78', slope: '#b7bd84', path: '#ecdfba',
    thatch: '#927845', thatchShade: '#5d4829', wall: '#f2ebd8', ink: '#2b2721',
    leaf: ['#aaad6c', '#7f8848', '#535f34'], dark: ['#6d7650', '#465038', '#262f25'],
    water: '#d6bd8c', ripple: '#99784d', rock: '#a69470', bamboo: '#f0eed3',
    white: '#fffdf4', red: '#a52f20', petal: '#fff6f0',
    coat: '#263f66', legging: '#f4efe0', skin: '#e8bd94', horse: '#80522e', pack: '#5c6a48'
  };

  // A fixed sequence, so both paintings put every stroke in the same place.
  function sequence(seed) {
    return (min, max) => {
      seed = seed * 48271 % 2147483647;
      return min + seed / 2147483647 * (max - min);
    };
  }
  const n = value => Math.round(value * 10) / 10;
  const svg = (body, box = '0 0 1440 900') => `<svg viewBox="${box}">${body}</svg>`;
  const stroke = (d, color, width, opacity = 1) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`;
  const fill = (d, color, opacity = 1) => `<path d="${d}" fill="${color}" opacity="${opacity}"/>`;
  const fade = (id, color, from, to) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity="${from}"/><stop offset="1" stop-color="${color}" stop-opacity="${to}"/></linearGradient>`;
  const soft = (id, blur) =>
    `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${blur}"/></filter>`;

  // Short brush touches scattered through an ellipse, denser towards its middle.
  function touches(rand, cx, cy, rx, ry, count, length, lean = 0, spread = .7) {
    let d = '';
    for (let i = 0; i < count; i++) {
      const angle = rand(0, 6.283), reach = rand(0, 1) ** .65;
      const tilt = lean + rand(-spread, spread), size = rand(length * .4, length);
      d += `M${n(cx + Math.cos(angle) * reach * rx)} ${n(cy + Math.sin(angle) * reach * ry)}l${n(Math.cos(tilt) * size)} ${n(Math.sin(tilt) * size)}`;
    }
    return d;
  }

  // A mass of leaves: a pale wet wash, then three tones laid from light above to dark below.
  function foliage(p, rand, cx, cy, rx, ry, { tones = p.leaf, density = 1, width = 3, opacity = 1 } = {}) {
    const count = Math.round(rx * ry / 46 * density);
    return `<g opacity="${opacity}">`
      + `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx * .95)}" ry="${n(ry * .85)}" fill="${tones[0]}" opacity=".22" filter="url(#sato-soft-${p.id})"/>`
      + stroke(touches(rand, cx, cy - ry * .18, rx, ry * .85, count, width * 2.6), tones[0], width, .8)
      + stroke(touches(rand, cx, cy + ry * .08, rx * .88, ry * .75, Math.round(count * .7), width * 2.4), tones[1], n(width * .85), .75)
      + stroke(touches(rand, cx, cy + ry * .34, rx * .66, ry * .5, Math.round(count * .4), width * 2), tones[2], n(width * .75), .7)
      + '</g>';
  }

  // Branches fork and thin; their tips are returned so leaves or blossom can be hung on them.
  function tree(p, rand, x, y, length, width, depth, lean = -Math.PI / 2) {
    const layers = new Map(), tips = [];
    (function grow(px, py, angle, len, thick, level) {
      const ex = px + Math.cos(angle) * len, ey = py + Math.sin(angle) * len;
      const bend = rand(-len * .18, len * .18), key = Math.max(.8, n(thick));
      layers.set(key, (layers.get(key) || '') + `M${n(px)} ${n(py)}Q${n((px + ex) / 2 + bend)} ${n((py + ey) / 2 - bend * .5)} ${n(ex)} ${n(ey)}`);
      if (level === 0) { tips.push([ex, ey]); return; }
      grow(ex, ey, angle - rand(.3, .8), len * rand(.66, .84), thick * .62, level - 1);
      grow(ex, ey, angle + rand(.3, .8), len * rand(.66, .84), thick * .62, level - 1);
      if (rand(0, 1) > .55) grow((px + ex) / 2, (py + ey) / 2, angle + rand(-1.3, 1.3), len * .6, thick * .42, level - 1);
    })(x, y, lean + rand(-.14, .14), length, width, depth);
    return { wood: [...layers].map(([w, d]) => stroke(d, p.ink, w, .9)).join(''), tips };
  }

  function blossomTree(p, seed, x, y, size, color = 'white') {
    const rand = sequence(seed);
    const { wood, tips } = tree(p, rand, x, y, size * .3, size * .075, 4);
    let flowers = '';
    // The painting carries more blossom than the wash: the trees bloom on waking.
    tips.forEach(([tx, ty]) => {
      const d = touches(rand, tx, ty, size * .11, size * .09, 9, .4);
      if (p.bloom || rand(0, 1) > .45) flowers += d;
    });
    return wood + stroke(flowers, p[color], n(size * (p.bloom ? .036 : .026)), .96);
  }

  function leafTree(p, seed, x, y, size, opacity = .9) {
    const rand = sequence(seed);
    const { wood, tips } = tree(p, rand, x, y, size * .3, size * .045, 4);
    let near = '', far = '';
    tips.forEach(([tx, ty], i) => {
      const d = touches(rand, tx, ty, size * .12, size * .08, 14, 6);
      if (i % 3) near += d; else far += d;
    });
    return `<g opacity="${opacity}">${wood}${stroke(near, p.leaf[0], 2.6, .85)}${stroke(far, p.leaf[1], 2.4, .85)}</g>`;
  }

  // A tall cryptomeria: ragged boughs widening downwards from a fine tip.
  function cedar(p, seed, x, y, height, color, opacity = 1) {
    const rand = sequence(seed);
    let boughs = '', heart = '';
    for (let t = 0; t <= 1; t += .045) {
      const at = y - height + t * height * .9, half = height * (.015 + t * .15) * rand(.75, 1.2);
      const count = Math.round(8 + t * 22);
      boughs += touches(rand, x - half * .45, at + half * .16, half * .65, height * .02, count, 9, 2.7, .5)
        + touches(rand, x + half * .45, at + half * .16, half * .65, height * .02, count, 9, .45, .5);
      heart += touches(rand, x, at, half * .35, height * .024, 7, 9, 1.57, 1.2);
    }
    return `<g opacity="${opacity}">${stroke(`M${x} ${y}Q${x - 3} ${n(y - height * .5)} ${x} ${n(y - height)}`, color, n(height * .022))}${stroke(boughs, color, 3.4, .88)}${stroke(heart, color, 4, .9)}</g>`;
  }

  // Sprays of narrow leaves picked out in pale pigment over the dark foliage.
  function bamboo(p, seed, sprays) {
    const rand = sequence(seed);
    let d = '';
    sprays.forEach(([x, y]) => {
      for (let i = 0; i < 5; i++) {
        const angle = .15 + i * .66 + rand(-.2, .2), len = rand(18, 32);
        const ex = x + Math.cos(angle) * len, ey = y + Math.sin(angle) * len;
        const ox = -Math.sin(angle) * 3.2, oy = Math.cos(angle) * 3.2;
        d += `M${x} ${y}Q${n((x + ex) / 2 + ox)} ${n((y + ey) / 2 + oy)} ${n(ex)} ${n(ey)}Q${n((x + ex) / 2 - ox)} ${n((y + ey) / 2 - oy)} ${x} ${y}z`;
      }
    });
    return fill(d, p.bamboo, .82);
  }

  function far(p) {
    const rand = sequence(11);
    let spots = '';
    for (let i = 0; i < 46; i++) spots += `M${n(rand(0, 1440))} ${n(rand(0, 620))}h.1`;
    return svg(`<defs>${soft(`sato-soft-${p.id}`, 5)}${soft(`sato-haze-${p.id}`, 6)}${soft(`sato-blur-${p.id}`, 1.4)}
        ${fade(`sato-peak-${p.id}`, p.mountain, .62, 0)}${fade(`sato-ridge-${p.id}`, p.mountain, .42, 0)}</defs>
      ${stroke(spots, p.thatch, 4, .16)}
      <g filter="url(#sato-haze-${p.id})">
        ${fill('M0 362Q40 348 70 326Q100 300 136 294Q178 288 208 258Q236 232 262 244Q290 262 312 290Q334 306 360 310Q384 334 404 344Q436 344 460 362Q530 420 610 500H0Z', `url(#sato-peak-${p.id})`)}
          ${fill('M180 470Q240 428 296 392Q340 388 372 366Q410 332 446 340Q478 350 508 382Q540 398 570 398Q660 450 760 520H180Z', `url(#sato-ridge-${p.id})`)}
          ${fill('M740 440Q820 396 870 372Q900 382 940 372Q990 330 1030 320Q1070 334 1104 328Q1160 282 1194 288Q1232 308 1272 300Q1340 268 1440 262V520H740Z', `url(#sato-ridge-${p.id})`, .7)}
      </g>
        <g filter="url(#sato-blur-${p.id})" opacity=".82">
        ${cedar(p, 101, 1282, 400, 190, p.cedarFar, .7)}
        ${cedar(p, 103, 1330, 396, 258, p.cedarFar)}
        ${cedar(p, 107, 1372, 408, 214, p.cedarFar, .85)}
        ${cedar(p, 109, 1420, 402, 176, p.cedarFar, .75)}
      </g>
      ${blossomTree(p, 113, 1398, 428, 118, 'red')}`);
  }

  // A kayabuki farmhouse: a deep, soft-shouldered thatch over a low plaster wall.
  function house(p, seed, x, y, scale) {
    const rand = sequence(seed);
    let straw = '', posts = '';
    for (let i = -112; i <= 112; i += 4.5) {
      const top = -126 + (Math.abs(i) > 56 ? (Math.abs(i) - 56) * .9 : 0) + rand(4, 30);
      straw += `M${n(i * .92)} ${n(top)}l${n(i * .2 + rand(-3, 3))} ${n(rand(16, 38))}`;
    }
    for (let i = -100; i <= 100; i += rand(12, 24)) posts += `M${n(i)} -34V0`;
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      ${fill('M-108-38H108V2H-108Z', p.wall)}
      ${fill('M-108-38H108V-22H-108Z', p.ink, .5)}
      ${stroke(posts, p.ink, 3.2, .85)}
      ${stroke('M-108-16H108M-110 2H112', p.ink, 2.4, .7)}
      ${fill('M-140-34Q-116-46-100-76Q-78-122-42-132Q-22-142 4-136Q24-146 50-134Q86-122 104-80Q118-52 144-32Q104-40 74-34Q30-44-10-36Q-64-44-92-34Q-116-30-140-34Z', p.thatch)}
      ${fill('M50-134Q86-122 104-80Q118-52 144-32Q112-40 82-36C78-70 66-108 50-134Z', p.thatchShade, .45)}
      ${stroke(straw, p.thatchShade, 1.3, .5)}
      ${fill('M28-84Q52-104 66-108Q76-92 94-80Q64-88 28-84Z', p.ink, .88)}
      ${stroke('M18-80Q50-108 68-112Q84-92 106-76', p.thatchShade, 5)}
      ${fill('M-30-130q8-9 18-3q-8-2-18 3ZM14-134q9-10 22-4q-11-2-22 4Z', p.ink, .9)}
      ${stroke('M-140-34Q-116-30-92-34Q-64-44-10-36Q30-44 74-34Q104-40 144-32', p.thatchShade, 6)}
      ${stroke('M-100-76Q-78-122-42-132Q-22-142 4-136Q24-146 50-134Q86-122 104-80', p.ink, 2, .6)}
    </g>`;
  }

  function hill(p) {
    const rand = sequence(23);
    let growth = '';
    [[1330, 438, 110, 66], [1420, 500, 84, 90], [1250, 560, 96, 50], [1384, 588, 110, 56], [842, 566, 70, 30], [960, 590, 90, 34]]
      .forEach(([cx, cy, rx, ry]) => { growth += foliage(p, rand, cx, cy, rx, ry, { width: 2.6, opacity: .78 }); });
    return svg(`<defs>${fade(`sato-hill-${p.id}`, p.hill, .98, 0)}</defs>
      ${fill('M620 730C700 640 760 530 850 468C920 430 980 418 1060 410C1150 392 1230 418 1300 450C1360 470 1410 468 1440 458V760H620Z', `url(#sato-hill-${p.id})`)}
      ${stroke('M1240 430C1280 440 1306 456 1346 466', p.ink, 2, .3)}
      ${stroke(touches(rand, 1060, 470, 200, 44, 150, 8, -1.57, .5), p.leaf[1], 1.5, .55)}
      ${blossomTree(p, 31, 856, 488, 122)}
      ${house(p, 41, 978, 420, .66)}
      ${house(p, 43, 1158, 418, 1.02)}
      ${growth}
      ${blossomTree(p, 47, 996, 546, 116, 'red')}
      ${blossomTree(p, 53, 1108, 566, 112)}
      ${blossomTree(p, 59, 1268, 544, 134)}`);
  }

  function middle(p) {
    const rand = sequence(67);
    let brush = '';
    [[60, 560, 120, 80], [200, 600, 110, 62], [120, 690, 150, 70], [430, 624, 70, 40], [396, 694, 54, 30],
      [1392, 650, 100, 60], [1180, 790, 130, 48], [1340, 810, 140, 66], [1010, 650, 66, 28]]
      .forEach(([cx, cy, rx, ry]) => { brush += foliage(p, rand, cx, cy, rx, ry, { opacity: .82 }); });
    // A craggy boulder: a shaded face, a broken ink outline and dry-brush cracks.
    const rock = (x, y, w, h) => {
      const at = (dx, dy) => `${n(x + dx * w)} ${n(y + dy * h)}`;
      const crest = `M${at(-1, 0)}L${at(-.86, -.5)}L${at(-.5, -.6)}L${at(-.3, -1)}L${at(.18, -.88)}L${at(.42, -1.02)}L${at(.72, -.54)}L${at(1, -.2)}`;
      return fill(`${crest}L${at(.66, .1)}L${at(-.3, .04)}Z`, p.rock)
        + fill(`M${at(.18, -.88)}L${at(.42, -1.02)}L${at(.72, -.54)}L${at(1, -.2)}L${at(.66, .1)}L${at(.3, -.3)}Z`, p.ink, .28)
        + stroke(`${crest}M${at(-.3, -.96)}L${at(-.14, -.5)}L${at(-.34, -.22)}M${at(.18, -.86)}L${at(.32, -.34)}`, p.ink, 2.4, .72)
        + stroke(touches(rand, x - w * .2, y - h * .35, w * .6, h * .3, 22, 7, 1.2, .3), p.ink, 1.3, .4);
    };
    let ripples = '';
    [[404, 580, 14], [384, 622, 22], [352, 668, 34], [318, 716, 44], [300, 764, 52], [272, 820, 70], [244, 872, 88]]
      .forEach(([x, y, w]) => { ripples += touches(rand, x, y, w * .8, 16, 12, w * .34, 0, .12); });
    return svg(`<defs>${fade(`sato-slope-${p.id}`, p.slope, .85, .2)}</defs>
      ${fill('M0 500C90 516 190 532 260 560C330 590 372 590 396 566L420 560C490 636 610 678 740 684C860 686 940 660 1010 618C1130 560 1300 590 1440 560V1900H0Z', `url(#sato-slope-${p.id})`)}
      ${fill('M400 562C396 596 372 612 372 640C372 668 334 680 316 706C294 738 320 752 290 786C250 828 190 846 150 1200H372C330 880 320 848 342 806C368 758 350 738 374 708C400 678 420 668 416 640C412 612 424 592 414 562Z', p.water)}
      ${stroke('M400 562C396 596 372 612 372 640C372 668 334 680 316 706C294 738 320 752 290 786C250 828 190 846 160 920M414 562C424 592 412 612 416 640C420 668 400 678 374 708C350 738 368 758 342 806C320 848 330 880 356 920', p.ink, 2.4, .55)}
      ${stroke(ripples, p.ripple, 1.6, .7)}
      ${fill('M1440 724C1360 712 1310 694 1230 690C1150 682 1090 640 1024 604L1012 612C1070 660 1130 708 1220 720C1300 730 1360 752 1440 766Z', p.path, .85)}
      ${brush}
      ${rock(318, 648, 42, 46)}${rock(440, 688, 34, 30)}${rock(250, 750, 46, 42)}${rock(398, 790, 36, 32)}${rock(196, 850, 56, 44)}
      ${leafTree(p, 71, 214, 640, 300)}
      ${leafTree(p, 73, 462, 668, 168, .72)}
      ${leafTree(p, 79, 1420, 690, 230)}`);
  }

  function front(p) {
    const rand = sequence(137);
    let brush = '';
    [[30, 800, 130, 92], [150, 872, 150, 62], [20, 908, 170, 70], [96, 724, 78, 46], [420, 902, 96, 30],
      [1420, 856, 124, 80], [1280, 896, 150, 52], [1130, 912, 100, 36]]
      .forEach(([cx, cy, rx, ry]) => { brush += foliage(p, rand, cx, cy, rx, ry, { tones: p.dark, density: 1.15, width: 3.4 }); });
    const twigs = tree(p, rand, 236, 920, 52, 7, 4, -.9).wood + tree(p, rand, 1330, 920, 56, 8, 4, -2).wood;
    return svg(`
      ${cedar(p, 139, 108, 846, 520, p.dark[2], .96)}
      ${brush}
      ${twigs}
      ${bamboo(p, 149, [[24, 560], [52, 602], [30, 668], [68, 704], [36, 756], [120, 836], [176, 868], [232, 884], [300, 892], [1250, 884], [1316, 900], [88, 640]])}`);
  }

  // The man walks ahead with the rope; his horse follows, head low under its load. Facing left.
  const walker = p => svg(`
    ${stroke('M84 42l-8 18M90 45l1 16M112 46l-5 16M119 42l9 18', p.ink, 3.6)}
    ${fill('M80 34Q92 27 106 31Q122 29 124 39Q122 50 108 49Q94 52 84 46Q76 46 68 55L58 60Q52 60 53 55L62 44Q69 32 80 34Z', p.horse)}
    ${stroke('M80 34Q92 27 106 31Q122 29 124 39M80 34Q69 32 62 44L53 55Q52 60 58 60L68 55Q76 46 84 46', p.ink, 1.8)}
    ${stroke('M65 40l-3-9 8 6M123 36q10 4 8 18M72 36l9 8', p.ink, 2.4)}
    ${fill('M87 30Q90 15 100 18Q114 16 115 32Z', p.pack)}
    ${stroke('M87 30Q90 15 100 18Q114 16 115 32M93 19l3 28M108 20l-2 28M86 25l30 2', p.ink, 1.3)}
    ${stroke('M25 33Q40 50 55 58', p.ink, .8)}
    ${stroke('M17 46l-6 9 1 7M22 47l5 7-1 8', p.legging, 4.6)}
    ${stroke('M8 62h7M24 62h7', p.ink, 2.6)}
    ${fill('M10 27Q17 19 24 24Q31 34 28 48L13 49Q14 40 9 36Z', p.coat)}
    ${stroke('M12 31Q18 40 26 34', p.coat, 4)}
    <circle cx="12" cy="19" r="5.6" fill="${p.skin}"/>
    ${fill('M6 17Q8 9 16 11Q21 14 18 20Q14 14 6 17Z', p.ink)}`, '0 0 136 66');

  const plane = (name, draw) => `<div class="sato-plane ${name}">${draw(WASH)}<div class="sato-bloom">${draw(PAINT)}</div></div>`;
  const petals = [[60, 45, 17, 0], [65, 50, 23, 9], [70, 54, 19, 4], [74, 47, 25, 14], [78, 56, 21, 7], [83, 52, 18, 2], [87, 48, 24, 12], [91, 40, 20, 16]]
    .map(([x, y, seconds, delay]) => `<i style="left:${x}%;top:${y}%;animation-duration:${seconds}s;animation-delay:-${delay}s"></i>`).join('');

  // The pair climb the painted trail towards the farmhouses, then set out again.
  const TRAIL = [
    [[1376, 750], [1310, 718], [1250, 706], [1186, 702]],
    [[1186, 702], [1122, 690], [1078, 652], [1016, 610]]
  ];
  function walkFrames() {
    const steps = [];
    TRAIL.forEach((curve, part) => {
      for (let i = part ? 1 : 0; i <= 8; i++) {
        const t = i / 8, u = 1 - t;
        const at = axis => u ** 3 * curve[0][axis] + 3 * u * u * t * curve[1][axis] + 3 * u * t * t * curve[2][axis] + t ** 3 * curve[3][axis];
        steps.push([at(0), at(1)]);
      }
    });
    let travelled = 0;
    const lengths = steps.map(([x, y], i) => i ? travelled += Math.hypot(x - steps[i - 1][0], y - steps[i - 1][1]) : 0);
    return `@keyframes sato-walk { ${steps.map(([x, y], i) => {
      const size = 1.12 - lengths[i] / travelled * .5;
      const opacity = i === 0 || i === steps.length - 1 ? 0 : 1;
      return `${(lengths[i] / travelled * 100).toFixed(2)}% { transform: translate(${(x / 14.4).toFixed(2)}%, ${(y / 9).toFixed(2)}%) scale(${size.toFixed(3)}); opacity: ${opacity}; }`;
    }).join(' ')} }`;
  }

  Stillwake.theme('satoyama', {
    catalog: { group: 'Ink & paint', brief: 'A spring hill village, plum blossom and mist on aged silk.', colors: ['#dedbd2', '#71816a', '#9a4314'] },
    copy: {
      line: 'Mist lifts over the satoyama and the packhorse climbs home. Still awake at $(Get-Date -Format T)',
      ok: 'A spring morning is folded into your clipboard. Paste it into Windows PowerShell.',
      fail: 'The mist closed over the path. Copy it by hand:',
      label: 'A thatched farmhouse: open settings'
    },
    markup: {
      scene: `<div id="satoyama-scene" class="scene" aria-hidden="true" data-wallpaper="lean">
        <div class="sato-land">
          ${plane('sato-far', far)}
          <div class="sato-mist sato-mist-high"></div>
          ${plane('sato-hill', hill)}
          <div class="sato-mist sato-mist-middle"></div>
          ${plane('sato-middle', middle)}
          <div class="sato-mist sato-mist-low"></div>
          <div class="sato-walker">${plane('sato-traveller', walker)}</div>
          ${plane('sato-front', front)}
          <div class="sato-petals">${petals}</div>
        </div>
      </div>`,
      art: `<svg class="art art-satoyama" viewBox="0 0 64 44" aria-hidden="true">
        <path d="M14 30H50V40H14Z" fill="#f2ebd8" stroke="#2b2721" stroke-width="1.5"/>
        <path d="M22 30V40M32 30V40M42 30V40" stroke="#2b2721" stroke-width="1.5"/>
        <path d="M4 31Q14 26 18 15Q24 6 32 7Q42 4 47 13Q52 26 61 31Q46 28 32 30Q18 28 4 31Z" fill="#927845" stroke="#4a3920" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M34 20Q40 13 43 13Q46 18 50 20Q42 18 34 20Z" fill="#2b2721"/>
      </svg>`
    },
    setup() {
      document.head.appendChild(document.createElement('style')).textContent = walkFrames();
    }
  });
})();
