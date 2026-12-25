// Zhuangzi: the butterfly dream as an ink-wash dusk, brushed here from generated strokes.
(() => {
  // A fixed sequence, so the same landscape is painted on every visit.
  function sequence(seed) {
    return (min, max) => {
      seed = seed * 48271 % 2147483647;
      return min + seed / 2147483647 * (max - min);
    };
  }
  const n = value => Math.round(value * 10) / 10;
  const INK = '#151b23';
  const svg = (body, box = '0 0 1440 900') => `<svg viewBox="${box}">${body}</svg>`;
  const fill = (d, color, opacity = 1) => `<path d="${d}" fill="${color}" opacity="${opacity}"/>`;
  const stroke = (d, color, width, opacity = 1) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`;
  const soft = (id, blur) =>
    `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${blur}"/></filter>`;
  const wash = (id, color, top, bottom) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity="${top}"/><stop offset="1" stop-color="${color}" stop-opacity="${bottom}"/></linearGradient>`;
  const glow = (id, color, strength) =>
    `<radialGradient id="${id}"><stop stop-color="${color}" stop-opacity="${strength}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;

  // Break a few guide points into an uneven, rocky crest.
  function crest(rand, points, roughness, depth = 4) {
    let line = points;
    for (let level = 0; level < depth; level++) {
      const next = [line[0]];
      for (let i = 1; i < line.length; i++) {
        const [ax, ay] = line[i - 1], [bx, by] = line[i];
        const reach = Math.hypot(bx - ax, by - ay) * roughness;
        next.push([(ax + bx) / 2 + rand(-reach, reach) * .4, (ay + by) / 2 + rand(-reach, reach)], line[i]);
      }
      line = next;
    }
    return line;
  }
  const trace = line => line.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x)} ${n(y)}`).join('');

  // A small tree in the Song manner: a crab-claw bare tree with dotted leaf clusters, or a pine with drooping tiers.
  function plant(r, x, y) {
    const h = r(16, 34);
    let bare = '', leaves = '';
    if (r(0, 1) < .42) {
      bare = `M${n(x)} ${n(y)}q${n(r(-3, 3))} ${n(-h * .5)} ${n(r(-2, 2))} ${n(-h)}`;
      for (let tier = 0; tier < 5; tier++) {
        const ty = y - h * (.3 + tier * .15), w = 12 - tier * 1.8;
        leaves += `M${n(x - w)} ${n(ty + 3)}Q${n(x)} ${n(ty - 5)} ${n(x + w)} ${n(ty + 3)}`;
      }
    } else {
      const top = x + r(-6, 6);
      bare = `M${n(x)} ${n(y)}Q${n(x + r(-4, 4))} ${n(y - h * .5)} ${n(top)} ${n(y - h)}`;
      for (let k = 0; k < 3; k++) {
        const side = k % 2 ? 1 : -1, by = y - h * (.38 + k * .2), bx = x + (top - x) * (.38 + k * .2);
        const tx = bx + side * h * r(.3, .5), ty = by - h * r(.12, .3);
        bare += `M${n(bx)} ${n(by)}q${n(side * h * .22)} ${n(-h * .04)} ${n(tx - bx)} ${n(ty - by)}`;
        for (let j = 0; j < 4; j++) leaves += `M${n(tx + r(-7, 7))} ${n(ty + r(-5, 5))}h.1`;
      }
    }
    return [bare, leaves];
  }

  // One mountain mass: a wash that dissolves downwards, dry strokes down its face and small trees along the crest.
  function ridge(rand, points, base, gradient, { texture = .3, dots = 0 } = {}) {
    const line = crest(rand, points, .13);
    const grow = sequence(Math.round(points[0][1] * 7 + points.length * 131));
    let hatch = '', bare = '', leaves = '';
    line.forEach(([x, y], i) => {
      if (i % 2) hatch += `M${n(x)} ${n(y + rand(4, 26))}q${n(rand(-9, 3))} ${n(rand(12, 28))} ${n(rand(-14, 8))} ${n(rand(30, 70))}`;
      if (dots && rand(0, 1) < dots) {
        // Draws the same numbers as before, so the approved ridge shapes stay put.
        for (let k = 0; k < 6; k++) rand(-12, 12), rand(-5, 14), rand(1, 6);
        const [b, l] = plant(grow, x + grow(-6, 6), y + grow(2, 8));
        bare += b; leaves += l;
      }
    });
    return fill(`${trace(line)}L${line.at(-1)[0]} ${base}L${line[0][0]} ${base}Z`, `url(#${gradient})`)
      + stroke(hatch, INK, 1.6, texture) + (bare ? stroke(bare, INK, 1.5, .85) + stroke(leaves, INK, 3, .7) : '');
  }

  const mist = (cx, cy, rx, ry, opacity) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#zz-mist)" opacity="${opacity}"/>`;

  function landscape() {
    const rand = sequence(17);
    let water = '', reeds = '';
    for (let i = 0; i < 54; i++) water += `M${n(rand(430, 1180))} ${n(rand(690, 840))}h${n(rand(14, 70))}`;
    for (let i = 0; i < 70; i++) {
      const x = i % 2 ? rand(1160, 1440) : rand(1320, 1440), y = rand(800, 900);
      reeds += `M${n(x)} ${n(y + 30)}q${n(rand(-8, 8))} ${n(rand(-30, -16))} ${n(rand(-22, 14))} ${n(rand(-64, -30))}`;
    }
    return svg(`<defs>${glow('zz-mist', '#b9c3cc', .7)}${glow('zz-moon', '#e8ecea', .34)}${soft('zz-haze', 3)}
        ${wash('zz-far', '#2f3b4a', .5, 0)}${wash('zz-mid', '#243040', .72, .02)}${wash('zz-near', '#17202b', .92, .2)}</defs>
      <circle cx="1090" cy="190" r="150" fill="url(#zz-moon)"/>
      <circle cx="1090" cy="190" r="46" fill="#dfe4e2" opacity=".34"/>
      <g filter="url(#zz-haze)">
        ${ridge(rand, [[-60, 500], [90, 380], [170, 250], [225, 300], [300, 420], [430, 480], [560, 560], [680, 640]], 640, 'zz-far', { texture: .12 })}
        ${ridge(rand, [[690, 660], [800, 560], [940, 470], [1030, 330], [1085, 370], [1170, 250], [1240, 330], [1320, 300], [1500, 440]], 660, 'zz-far', { texture: .12 })}
      </g>
      ${mist(330, 500, 460, 74, .75)}${mist(1090, 520, 520, 84, .8)}
      ${ridge(rand, [[-60, 470], [40, 410], [100, 430], [170, 520], [290, 590], [440, 630], [600, 690], [740, 780]], 780, 'zz-mid', { texture: .24, dots: .25 })}
      ${ridge(rand, [[720, 800], [860, 690], [1010, 630], [1130, 540], [1220, 450], [1270, 392], [1312, 440], [1380, 420], [1500, 520]], 800, 'zz-mid', { texture: .3, dots: .3 })}
      ${mist(720, 630, 560, 60, .34)}${mist(120, 640, 300, 60, .5)}${mist(1300, 650, 320, 66, .55)}
      ${stroke(water, '#c4ced6', 1.5, .2)}
      ${ridge(rand, [[940, 900], [1100, 830], [1210, 800], [1330, 742], [1500, 700]], 1400, 'zz-near', { texture: .3, dots: .4 })}
      ${stroke(reeds, INK, 2.2, .7)}`);
  }

  // A fan of pine needles spread above its twig.
  function needles(rand, cx, cy, radius) {
    let d = '';
    for (let tuft = 0; tuft < radius / 6; tuft++) {
      const x = cx + rand(-radius, radius), y = cy + rand(-radius * .22, radius * .22);
      for (let i = 0; i < 13; i++) {
        const angle = -Math.PI + i / 12 * Math.PI + rand(-.12, .12), length = rand(13, 26);
        d += `M${n(x)} ${n(y)}l${n(Math.cos(angle) * length)} ${n(Math.sin(angle) * length * .72)}`;
      }
    }
    return d;
  }

  // The old pine and the knoll beneath it.
  function pine() {
    const rand = sequence(41);
    let bark = '', moss = '', boughs = '', shade = '';
    for (let i = 0; i < 46; i++) {
      const t = i / 46, x = 236 - 74 * Math.sin(t * 2.4) + rand(-13, 13), y = 730 - t * 370;
      bark += `M${n(x)} ${n(y)}q${n(rand(-7, 7))} -7 ${n(rand(-3, 3))} -15`;
    }
    for (let i = 0; i < 110; i++) moss += `M${n(rand(10, 500))} ${n(rand(742, 800))}h${n(rand(2, 9))}`;
    [[150, 352, 100], [262, 322, 78], [70, 420, 76], [330, 396, 92], [402, 434, 58], [96, 508, 58], [214, 372, 66]]
      .forEach(([x, y, r]) => {
        shade += `<ellipse cx="${x}" cy="${y - 6}" rx="${r}" ry="${n(r * .26)}" fill="#111a20" opacity=".55" filter="url(#zz-haze)"/>`;
        boughs += needles(rand, x, y, r);
      });
    const trunk = 'M190 742Q224 700 204 640Q176 560 172 500Q170 430 208 362L228 368Q204 440 212 500Q222 560 254 632Q278 694 262 726Q282 736 310 748Q262 742 236 750Q216 742 172 752Z';
    return svg(`<defs>${wash('zz-knoll', '#141c25', .96, .5)}<clipPath id="zz-trunk"><path d="${trunk}"/></clipPath></defs>
      ${fill('M-200 700Q20 690 130 718Q260 738 390 736Q452 742 500 780Q560 832 640 900L700 1400H-200Z', 'url(#zz-knoll)')}
      ${fill(trunk, INK)}
      ${stroke('M196 470Q150 420 70 424M186 430Q168 376 150 356M212 388Q240 342 268 326M180 505Q140 500 98 512M198 456Q260 392 330 398Q372 406 404 434', INK, 9)}
      ${stroke('M150 420L112 396M330 398L352 372M108 426L86 448', INK, 4)}
      <g clip-path="url(#zz-trunk)">${stroke(bark, '#3a4551', 1.8, .55)}</g>
      ${shade}
      ${stroke(boughs, '#10171c', 1.5, .92)}
      ${stroke(moss, INK, 3, .8)}`);
  }

  // Zhuang Zhou, asleep with his back to the trunk and his hands loose on one knee.
  const ROBE = 'M38 70Q22 104 28 132Q28 150 12 160Q70 170 150 160Q172 157 178 148Q158 138 150 118Q142 94 124 96Q108 99 100 118Q90 100 82 76Q74 56 56 56Q44 57 38 70Z';
  const scholar = () => svg(`<defs>${glow('zz-halo', '#cdd5d8', .3)}
      <linearGradient id="zz-hem" gradientUnits="userSpaceOnUse" x1="0" y1="110" x2="0" y2="168"><stop stop-color="#10171c" stop-opacity="0"/><stop offset="1" stop-color="#10171c" stop-opacity=".85"/></linearGradient></defs>
    <ellipse cx="338" cy="668" rx="150" ry="116" fill="url(#zz-halo)"/>
    <ellipse cx="320" cy="752" rx="118" ry="13" fill="#0c1218" opacity=".6" filter="url(#zz-haze)"/>
    <g transform="translate(222 586) scale(.98) rotate(-7 100 156)">
      ${fill('M38 70Q22 104 28 132Q28 150 12 160Q70 170 150 160Q172 157 178 148Q158 138 150 118Q142 94 124 96Q108 99 100 118Q90 100 82 76Q74 56 56 56Q44 57 38 70Z', '#c6ccca')}
      ${fill('M38 70Q22 104 28 132Q28 150 12 160Q40 164 62 162Q42 132 52 92Z', '#88929a', .8)}
      ${fill('M56 74Q72 96 98 104Q112 104 122 96Q132 104 120 116Q98 142 74 130Q52 114 46 88Z', '#aeb6b7')}
      ${fill(ROBE, 'url(#zz-hem)')}
      ${stroke(ROBE, INK, 2.6)}
      ${stroke('M56 74Q72 96 98 104Q112 104 122 96M120 116Q98 142 74 130Q52 114 46 88M124 98Q138 122 140 148M100 118Q112 140 106 160M44 146Q70 140 92 152', INK, 1.8, .85)}
      ${stroke('M54 58L72 80L66 98M38 118Q58 130 80 126', '#333c46', 5)}
      ${fill('M156 148Q172 140 184 152L182 160H156Z', INK)}
      ${fill('M116 96Q124 90 134 96Q132 104 122 104Z', '#d9d5c8')}
      <ellipse cx="62" cy="41" rx="15" ry="17" fill="#d9d5c8" transform="rotate(14 62 41)"/>
      ${fill('M46 46Q40 22 62 22Q78 23 79 34Q68 28 60 33Q54 38 54 52Z', INK)}
      <circle cx="52" cy="19" r="8" fill="${INK}"/>
      ${stroke('M41 22L64 15', INK, 2.2)}
      ${stroke('M66 40q4 3 8 0M75 45l3 5-4 1M68 53l6-1', INK, 1.5)}
      ${stroke('M70 56q2 12 8 20M74 55q5 10 12 15M66 56q-1 10 2 18', '#2b333d', 1.3)}
      ${fill('M186 158q-12-3-8-15q2-6 8-7q-6-5-4-10q4-6 9 0q2 5-3 10      q10 2 11 11q2 12-13 11Z', '#252f39')}
          </g>
          <path d="M196 750Q260 743 320 742Q380 741 424 745L480 764L196 800Z" fill="#141c25" filter="url(#zz-haze)"/>
          <path d="M196 750Q260 743 320 742Q380 741 424 745L480 764L196 800Z" fill="#141c25" opacity=".9"/>
          ${stroke('M272 744l-2-8M278 744l3-9M338 742l-1-7M345 742l3-8M394 741l-1-6M402 742l3-7', INK, 1.4, .9)}`);

  const seal = () => `<svg class="zz-seal" viewBox="0 0 40 40">
    <path d="M3 4L20 2L37 3L38 22L36 37L18 38L3 36L2 19Z" fill="#a8372a"/>
    <path d="M7 8L33 7L32 33L8 32Z" fill="none" stroke="#f1e6dc" stroke-width="1.6"/>
    <path d="M19 19Q12 8 10 14Q10 20 18 21Q10 23 13 28Q17 30 19 23ZM21 19Q28 8 30 14Q30 20 22 21Q30 23 27 28Q23 30 21 23ZM19 14h2v15h-2Z" fill="#f1e6dc"/>
  </svg>`;

  const WINGS = `<path d="M50 40C38 8 8 2 5 18C3 32 24 45 49 44ZM50 40C62 8 92 2 95 18C97 32 76 45 51 44ZM49 45C28 44 16 56 23 67C31 78 46 64 50 48ZM51 45C72 44 84 56 77 67C69 78 54 64 50 48Z" fill="url(#zz-wing)" stroke="#e9fff6" stroke-width="1.2"/>
    <path d="M48 41Q32 24 13 17M48 42Q32 34 14 31M47 47Q34 52 28 64M52 41Q68 24 87 17M52 42Q68 34 86 31M53 47Q66 52 72 64" fill="none" stroke="#1c6a63" stroke-width="1" opacity=".55"/>`;
  const butterfly = `<div class="zz-bug">
    <svg class="zz-glow" viewBox="0 0 100 100"><defs>${glow('zz-shine', '#8ff5d2', .55)}</defs><circle cx="50" cy="50" r="50" fill="url(#zz-shine)"/></svg>
    <div class="zz-wings"><svg viewBox="0 0 100 80"><defs><radialGradient id="zz-wing" cx="50%" cy="52%" r="55%"><stop stop-color="#effff8"/><stop offset=".45" stop-color="#7eeccb"/><stop offset="1" stop-color="#2f9fa6"/></radialGradient></defs>${WINGS}</svg></div>
    <svg class="zz-body" viewBox="0 0 100 80"><path d="M50 34Q54 46 50 62Q46 46 50 34Z" fill="#123b3a"/><path d="M50 35Q46 24 39 20M50 35Q54 24 61 20" fill="none" stroke="#d8fff0" stroke-width="1.2" stroke-linecap="round"/></svg>
  </div>`;

  const motes = [[30, 62, 19, 2], [39, 74, 24, 11], [52, 29, 21, 6], [66, 68, 27, 17], [74, 36, 18, 9], [83, 57, 23, 4]]
    .map(([x, y, seconds, delay]) => `<i style="left:${x}%;top:${y}%;animation-duration:${seconds}s;animation-delay:-${delay}s"></i>`).join('');

  // A closed curve through open sky, in percentages of the window: around the circle, never across it.
  const LOOP = [[31, 62], [25, 42], [37, 30], [54, 28], [69, 33], [78, 51], [69, 66], [55, 73], [41, 70]];
  function flightFrames() {
    const points = [];
    LOOP.forEach((p1, i) => {
      const at = offset => LOOP[(i + offset + LOOP.length) % LOOP.length];
      const p0 = at(-1), p2 = at(1), p3 = at(2);
      for (let step = 0; step < 4; step++) {
        const t = step / 4;
        const axis = a => .5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t * t * t);
        points.push([axis(0), axis(1)]);
      }
    });
    return `@keyframes zz-flight { ${[...points, points[0]].map(([x, y], i) => {
      const next = points[(i + 1) % points.length];
      const tilt = Math.max(-18, Math.min(18, (next[0] - x) * 5));
      // Alternate samples dip and rise, as a butterfly does.
      const bob = i % 2 && i < points.length ? 1.1 : 0;
      return `${(i / points.length * 100).toFixed(2)}% { transform: translate(${x.toFixed(2)}%, ${(y + bob).toFixed(2)}%) rotate(${tilt.toFixed(1)}deg); }`;
    }).join(' ')} }`;
  }

  Stillwake.theme('zhuangzi', {
    copy: {
      line: 'Zhuang Zhou or the butterfly? Either way, still awake at $(Get-Date -Format T)',
      ok: 'The dream is folded into your clipboard. Paste it into Windows PowerShell.',
      fail: 'The butterfly slipped away. Copy it by hand:',
      label: 'A jade butterfly: open settings'
    },
    markup: {
      scene: `<div id="zhuangzi-scene" class="scene" aria-hidden="true" data-wallpaper="lean">
        <div class="zz-land">
          <div class="zz-plane">${landscape()}</div>
          <div class="zz-plane zz-pine">${pine()}</div>
          <div class="zz-plane zz-scholar">${scholar()}</div>
        </div>
        ${seal()}
        <div class="zz-dream">
          <div class="zz-motes">${motes}</div>
          <div class="zz-flight">${butterfly}</div>
        </div>
      </div>`,
      art: `<svg class="art art-zhuangzi" viewBox="0 0 64 44" aria-hidden="true">
        <path d="M31 21C25 4 8 2 7 11C6 19 18 25 31 24ZM33 21C39 4 56 2 57 11C58 19 46 25 33 24ZM31 25C20 25 14 32 18 38C23 43 30 35 32 27ZM33 25C44 25 50 32 46 38C41 43 34 35 32 27Z" fill="#7eeccb" stroke="#2f9fa6" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M32 18V34M32 19Q29 12 25 11M32 19Q35 12 39 11" fill="none" stroke="#2f9fa6" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`
    },
    setup() {
      document.head.appendChild(document.createElement('style')).textContent = flightFrames();
    }
  });
})();
