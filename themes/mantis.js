// Mantis: a praying mantis on a stem against deep blue. The head follows the pointer, the colour follows the hour, and time awake brings a small garden.
(() => {
  const app = Stillwake;
  const STAGES = [5, 15, 30, 60, 120];
  const VB = 'viewBox="0 0 420 800"';

  // Green by day, brown by night; the two are stacked and crossfaded.
  const GREEN = { base: '#7fb050', mid: '#4f8238', dark: '#2f5a2a', hi: '#b4d77c', wing: '#9ccb68', vein: '#5e9140', eye: '#d8e79a', pupil: '#16280f' };
  const BROWN = { base: '#9a7646', mid: '#70512d', dark: '#44301a', hi: '#c6a064', wing: '#b48e55', vein: '#7a5a32', eye: '#e2c98a', pupil: '#24170a' };

  // Anatomy, in a 420 x 800 box shared by every layer so the parts line up.
  const NECK = [272, 314], SHOULDER = [272, 338];
  const pct = ([x, y]) => `${(x / 4.2).toFixed(2)}% ${(y / 8).toFixed(2)}%`;

  const leg = (P, a, k, f, w) => `<path d="M${a} L${k} L${f}" fill="none" stroke="${P.mid}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="M${a} L${k}" fill="none" stroke="${P.base}" stroke-width="${w - 1.6}" stroke-linecap="round"/><circle cx="${f.split(' ')[0]}" cy="${f.split(' ')[1]}" r="2.6" fill="${P.dark}"/>`;

  function bodyInner(P) {
    return `
      <g opacity=".92">
        ${leg(P, '298 430', '280 404', '262 434', 3.6)}
        ${leg(P, '303 458', '286 438', '264 478', 3.8)}
      </g>
      <path d="M293 428 C286 476 300 540 331 606 L339 606 C348 560 330 490 316 434Z" fill="${P.mid}"/>
      <path d="M298 434 C296 490 312 556 335 600 C328 540 312 490 306 438Z" fill="${P.base}" opacity=".8"/>
      <path d="M300 436 C298 500 318 566 352 626 C358 566 340 494 314 438Z" fill="${P.wing}" opacity=".9"/>
      <path d="M296 434 C290 494 308 560 342 620 C348 562 332 492 312 436Z" fill="${P.wing}" stroke="${P.vein}" stroke-width="1.1"/>
      <path d="M303 442 C306 500 322 556 340 604 M300 470 L318 478 M304 500 L324 510 M310 532 L330 544 M318 566 L338 576" fill="none" stroke="${P.vein}" stroke-width=".9" opacity=".8"/>
      <path d="M266 316 C268 342 276 384 288 428 L306 434 C298 392 288 346 279 316Z" fill="${P.base}"/>
      <path d="M279 316 C288 346 298 392 306 434 L300 432 C294 392 285 350 276 318Z" fill="${P.mid}" opacity=".85"/>
      <path d="M270 322 C274 360 282 396 292 428" fill="none" stroke="${P.hi}" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
      <ellipse cx="273" cy="338" rx="9.5" ry="8" fill="${P.base}" stroke="${P.mid}" stroke-width="1.2"/>
      <ellipse cx="302" cy="440" rx="14" ry="12" transform="rotate(-12 302 440)" fill="${P.base}" stroke="${P.mid}" stroke-width="1.2"/>
      <path d="M296 436 C300 432 308 432 312 436" fill="none" stroke="${P.hi}" stroke-width="2" stroke-linecap="round" opacity=".8"/>
      ${leg(P, '294 436', '274 414', '257 448', 4.4)}
      ${leg(P, '299 464', '280 450', '258 500', 4.6)}`;
  }

  function foreInner(P) {
    const one = (dark, dx, dy) => `<g transform="translate(${dx} ${dy})">
      <path d="M272 338 L260 354" fill="none" stroke="${dark ? P.dark : P.mid}" stroke-width="7" stroke-linecap="round"/>
      <path d="M262 356 L238 316" fill="none" stroke="${dark ? P.dark : P.mid}" stroke-width="10.5" stroke-linecap="round"/>
      <path d="M262 355 L240 318" fill="none" stroke="${dark ? P.mid : P.base}" stroke-width="7" stroke-linecap="round"/>
      <path d="M240 318 L244 368" fill="none" stroke="${dark ? P.dark : P.mid}" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M241 320 L245 366" fill="none" stroke="${dark ? P.mid : P.base}" stroke-width="3" stroke-linecap="round"/>
      <path d="M246 366 L252 374" fill="none" stroke="${P.dark}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M255 346 l-5 3 M251 338 l-5 3 M247 330 l-5 3 M243 360 l4 -3 M243 349 l4 -3 M242 338 l4 -3" fill="none" stroke="${P.dark}" stroke-width="1.6" stroke-linecap="round"/>
    </g>`;
    return one(true, -7, 3) + one(false, 0, 0);
  }

  function headInner(P) {
    return `
      <path d="M262 274 C246 238 232 224 224 218" fill="none" stroke="${P.mid}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M282 274 C298 240 308 228 314 218" fill="none" stroke="${P.mid}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M249 273 L295 273 L284 306 L272 318 L260 306Z" fill="${P.base}" stroke="${P.mid}" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M262 288 L282 288 L276 304 L268 304Z" fill="${P.mid}" opacity=".55"/>
      <path d="M268 311 L276 311 M272 304 L272 316" stroke="${P.dark}" stroke-width="1.4" stroke-linecap="round" fill="none"/>
      <ellipse cx="254" cy="283" rx="9.5" ry="12" transform="rotate(14 254 283)" fill="${P.eye}" stroke="${P.mid}" stroke-width="1.2"/>
      <ellipse cx="290" cy="283" rx="9.5" ry="12" transform="rotate(-14 290 283)" fill="${P.eye}" stroke="${P.mid}" stroke-width="1.2"/>
      <circle cx="255" cy="286" r="4.2" fill="${P.pupil}"/><circle cx="289" cy="286" r="4.2" fill="${P.pupil}"/>
      <circle cx="253.6" cy="284.4" r="1.2" fill="#fff" opacity=".85"/><circle cx="287.6" cy="284.4" r="1.2" fill="#fff" opacity=".85"/>
      <circle cx="272" cy="278" r="1.6" fill="${P.dark}"/><circle cx="266" cy="280" r="1.1" fill="${P.dark}"/><circle cx="278" cy="280" r="1.1" fill="${P.dark}"/>`;
  }

  // Two stacked copies of a part, green and brown; the brown one fades in with the hour.
  const part = (cls, inner, extra = '') => `<div class="mt-part ${cls}"${extra}><svg ${VB} aria-hidden="true">${inner(GREEN)}</svg><svg class="mt-br" ${VB} aria-hidden="true">${inner(BROWN)}</svg></div>`;

  // Plants, drawn with a fixed sequence of varied leaves.
  const leaf = (x, y, a, l, w, c) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0 C${l * .25} ${-w} ${l * .7} ${-w * .85} ${l} 0 C${l * .7} ${w * .5} ${l * .28} ${w * .65} 0 0Z" fill="${c}"/><path d="M2 0 C${l * .4} ${-w * .12} ${l * .7} ${-w * .1} ${l * .94} 0" fill="none" stroke="#a7d6a0" stroke-width="1" opacity=".5"/></g>`;
  const stem = (d, w, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#7cc08a" stroke-width="${Math.max(1, w * .22)}" stroke-linecap="round" opacity=".45" transform="translate(-${w * .22} 0)"/>`;
  const bud = (x, y, r = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0 C-11 -8 -10 -26 0 -40 C10 -26 11 -8 0 0Z" fill="#d89ab0"/><path d="M0 0 C-12 -6 -12 -20 -4 -28 C-6 -16 -2 -8 0 0Z M0 0 C12 -6 12 -20 4 -28 C6 -16 2 -8 0 0Z" fill="#3f8a5a"/></g>`;
  const bloom = (x, y, r = 0, s = 1) => {
    let p = '';
    for (let i = 0; i < 8; i++) p += `<ellipse cx="0" cy="-17" rx="6.4" ry="13" transform="rotate(${i * 45 + (i % 2) * 6})" fill="${i % 2 ? '#f3d4e0' : '#fbe9f0'}"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${p}<circle r="7" fill="#f1c552"/><circle r="3" cx="-1" cy="-1" fill="#c88a1e"/></g>`;
  };
  const dew = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#bfe4ff" opacity=".85"/><circle cx="${x - r * .3}" cy="${y - r * .35}" r="${r * .32}" fill="#fff"/>`;

  // Each stem keeps its leaves as data, so a dew drop can be placed exactly on one. Stems run on below the box; on a phone the mantis sits higher and the stems still reach the floor.
  const LEAF_MAIN = [
    [238, 696, 206, 132, 15, '#2f6a52'], [250, 630, -24, 118, 13, '#3a7a5a'], [257, 562, 196, 106, 12, '#2c6650'],
    [256, 404, 202, 92, 11, '#3a7a5a'], [241, 262, 208, 72, 9, '#2f6a52'], [222, 198, -34, 62, 9, '#3a7a5a'],
    [230, 880, 204, 120, 14, '#2c6650'], [226, 980, -22, 130, 14, '#3a7a5a'], [226, 1100, 200, 124, 13, '#2f6a52']
  ];
  const LEAF_B = [
    [148, 690, 330, 100, 12, '#244f55'], [150, 628, 192, 96, 11, '#2a5a58'], [158, 568, -20, 82, 10, '#244f55'], [140, 484, 198, 70, 9, '#2a5a58'],
    [128, 380, -28, 58, 8, '#244f55'], [146, 900, 200, 108, 12, '#2a5a58'], [148, 1020, -24, 110, 12, '#244f55']
  ];
  const LEAF_C = [[386, 760, 188, 96, 12, '#2a5f58'], [374, 700, 196, 82, 11, '#3a7a5e'], [372, 660, -150, 64, 9, '#2a5f58'], [388, 900, 196, 100, 12, '#3a7a5e']];
  const LEAF_X = [[246, 586, 214, 74, 9, '#3a7a5a'], [236, 726, 342, 84, 10, '#2c6650'], [150, 650, 330, 62, 8, '#2a5a58'], [388, 720, 196, 60, 8, '#3a7a5e'], [214, 150, 200, 50, 7, '#3a7a5a'], [236, 840, -30, 90, 10, '#2c6650']];
  const leaves = list => list.map(s => leaf(...s)).join('');
  // A drop hangs from the underside of a leaf, a fraction t of the way along it.
  const dewOn = ([x, y, a, l, w], t, r = 3.8) => {
    const rad = a * Math.PI / 180, px = x + l * t * Math.cos(rad), py = y + l * t * Math.sin(rad);
    return dew(+(px - Math.sin(rad) * -w * .22).toFixed(1), +(py + Math.cos(rad) * w * .3 + r * .6).toFixed(1), r);
  };

  const STEM_MAIN = 'M226 1500 L226 800 C226 730 240 670 252 610 C262 548 264 490 256 440 C250 396 250 340 238 290 C232 250 222 200 212 150 C208 132 205 114 205 98';
  const STEM_B = 'M148 1500 L148 800 C146 730 140 668 150 610 C160 540 152 470 138 414 C130 372 124 316 122 262';
  const STEM_C = 'M388 1500 L388 800 C384 748 372 706 372 664 C372 640 376 618 384 596';

  const mainStem = `<svg ${VB} aria-hidden="true">
    ${leaves(LEAF_MAIN)}
    ${stem(STEM_MAIN, 8.5, '#2f6a52')}
    <ellipse cx="252" cy="610" rx="6.5" ry="4" fill="#2a5f48"/><ellipse cx="256" cy="440" rx="6" ry="3.6" fill="#2a5f48"/><ellipse cx="222" cy="186" rx="5" ry="3" fill="#2a5f48"/>
    ${bud(205, 100, -6, 1)}
  </svg>`;
  const backStem = `<svg ${VB} aria-hidden="true">
    ${leaves(LEAF_B)}
    ${stem(STEM_B, 6.5, '#264f58')}
    ${bud(122, 264, 8, .8)}
  </svg>`;
  const thirdStem = `<svg ${VB} aria-hidden="true">
    ${leaves(LEAF_C)}
    ${stem(STEM_C, 6, '#2a5f58')}
    ${bud(384, 598, 14, .75)}
  </svg>`;
  const dewLayer = `<svg ${VB} aria-hidden="true">${dewOn(LEAF_MAIN[0], .9, 4.2)}${dewOn(LEAF_MAIN[2], .86)}${dewOn(LEAF_MAIN[3], .88, 3.4)}${dewOn(LEAF_B[0], .9, 3.6)}${dewOn(LEAF_B[1], .88, 3.4)}${dewOn(LEAF_B[3], .85, 3)}${dewOn(LEAF_C[1], .9, 3.4)}</svg>`;
  const extraLeaves = `<svg ${VB} aria-hidden="true">${leaves(LEAF_X)}</svg>`;
  const blooms = `<svg ${VB} aria-hidden="true">${bloom(205, 92, -6, 1.1)}${bloom(122, 256, 8, .85)}</svg>`;


  const miniParts = P => `<g transform="translate(242 231) scale(-.34 .34)">${bodyInner(P)}${foreInner(P)}${headInner(P)}</g>`;
  const mini = `<div class="mt-part mt-mini"><svg ${VB} aria-hidden="true">${miniParts(GREEN)}</svg><svg class="mt-br" ${VB} aria-hidden="true">${miniParts(BROWN)}</svg></div>`;

  const mothSvg = `<svg ${VB} aria-hidden="true"><g transform="translate(200 310)">
    <path d="M-1 -2 C-14 -14 -24 -4 -19 5 C-14 11 -4 8 -1 3Z" fill="#e8e2c8" stroke="#b5ae8c" stroke-width=".8"/>
    <path d="M1 -2 C14 -14 24 -4 19 5 C14 11 4 8 1 3Z" fill="#e8e2c8" stroke="#b5ae8c" stroke-width=".8"/>
    <path d="M-1 3 C-9 12 -8 18 -2 18 L0 12Z M1 3 C9 12 8 18 2 18 L0 12Z" fill="#cfc7a6" opacity=".9"/>
    <ellipse cx="0" cy="2" rx="2.4" ry="8" fill="#8a826a"/>
    <path d="M-1 -6 C-5 -13 -9 -14 -11 -13 M1 -6 C5 -13 9 -14 11 -13" fill="none" stroke="#8a826a" stroke-width=".9" stroke-linecap="round"/>
  </g></svg>`;

  const small = (body, wing, w = 26, h = 16, extra = '') => `<svg viewBox="0 0 26 16" width="${w}" height="${h}" aria-hidden="true">${extra}<path d="M13 8 C9 1 2 1 2 6 C2 11 9 11 13 8Z M13 8 C17 1 24 1 24 6 C24 11 17 11 13 8Z" fill="${wing}" opacity=".85"/><ellipse cx="13" cy="8.5" rx="2.2" ry="4.6" fill="${body}"/></svg>`;
  const farSvg = small('#8fa6c9', '#c9d8f2', 24, 15);
  const flySvg = small('#1c2030', '#aebbd4', 20, 12);
  const beeSvg = `<svg viewBox="0 0 26 16" width="30" height="18" aria-hidden="true"><path d="M13 8 C10 0 4 0 4 4 C4 9 10 10 13 8Z M13 8 C16 0 22 0 22 4 C22 9 16 10 13 8Z" fill="#cfe0f6" opacity=".8"/><ellipse cx="13" cy="10" rx="6.6" ry="4.4" fill="#e8b830"/><path d="M10 6.4 L10 13.6 M14 5.8 L14 14.2 M17.6 7 L17.6 13" stroke="#2a2210" stroke-width="1.7"/><circle cx="6.6" cy="10" r="2.4" fill="#2a2210"/></svg>`;

  const markup = `<div id="mantis-scene" class="scene" aria-hidden="true">
    <div class="mt-sky"></div><div class="mt-sky mt-sky-b"></div>
    <div class="mt-far"><div class="mt-far-in">${farSvg}</div></div>
    <div class="mt-g mt-g2 mt-fly"><div class="mt-fly-in mt-m2">${flySvg}</div></div>
    <div class="mt-g mt-g4 mt-bee"><div class="mt-fly-in mt-m4">${beeSvg}</div></div>
    <div id="mt-plant" class="mt-plant">
      <div class="mt-layer mt-g mt-g1">${backStem}</div>
      <div class="mt-layer mt-g mt-g5 mt-m5">${mini}</div>
      <div class="mt-layer">${mainStem}</div>
      <div class="mt-layer mt-g mt-g3">${thirdStem}</div>
      <div class="mt-layer mt-g mt-g4">${extraLeaves}</div>
      <div class="mt-layer mt-g mt-g2">${blooms}</div>
      <div class="mt-layer mt-g mt-g3 mt-dew mt-m3">${dewLayer}</div>
      <div class="mt-layer mt-body">${part('', bodyInner)}</div>
      <div class="mt-layer mt-fore">${part('', foreInner)}</div>
      <div class="mt-layer mt-aim"><div class="mt-layer mt-turn">${part('', headInner)}</div></div>
      <div class="mt-layer mt-moth">${mothSvg}</div>
    </div>
    <div class="mt-mute"></div>
  </div>`;

  let scene = null, plant = null, aimEl = null, lastStage = -1, lastBrown = -1, lastAim = '', pending = null, moveTimer = 0, idleTimer = 0;

  function brownAt(now) {
    const h = now.getHours() + now.getMinutes() / 60;
    // Fully green through the day, fully brown at night, blending over dawn and dusk.
    const w = h < 5 || h >= 21 ? 1 : h < 9 ? (9 - h) / 4 : h < 16 ? 0 : (h - 16) / 5;
    return Math.round(w * 10) / 10;
  }
  const stageOf = () => STAGES.filter(m => app.sessionMs() / 6e4 >= m).length;
  const liveNow = () => {
    const s = app.state('mantis');
    return s.active && s.awake && s.gentle && !s.hidden && s.scenery;
  };

  function setAim(value) {
    if (value === lastAim || !aimEl) return;
    lastAim = value;
    if (value) aimEl.style.setProperty('--mt-aim', value); else aimEl.style.removeProperty('--mt-aim');
  }
  function clearAim() {
    clearTimeout(moveTimer); clearTimeout(idleTimer);
    moveTimer = idleTimer = 0; pending = null;
    setAim('');
  }
  function lookAt(x, y) {
    const r = plant.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, (x - (r.left + r.width * .6476)) / (r.width * .9)));
    const ny = Math.max(-1, Math.min(1, (y - (r.top + r.height * .365)) / (r.height * .5)));
    setAim(`rotate(${Math.round(nx * 20)}deg) translate(${Math.round(nx * 2)}px, ${Math.round(ny * 3)}px) scaleX(${(1 - .07 * Math.abs(nx)).toFixed(2)})`);
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => setAim(''), 9000);
  }
  // The head follows after a short delay, at most a few times a second.
  function point(event) {
    if (!scene || !liveNow()) return;
    pending = [event.clientX, event.clientY];
    if (moveTimer) return;
    moveTimer = setTimeout(() => {
      moveTimer = 0;
      if (pending && liveNow()) lookAt(...pending);
      pending = null;
    }, event.type === 'pointerdown' ? 120 : 220);
  }

  Stillwake.theme('mantis', {
    catalog: { group: 'Living landscapes', brief: 'A praying mantis on a stem against deep blue. Its head follows your pointer, its colour follows the hour, and a small garden grows around it.', colors: ['#0a1e44', '#2b66b0', '#8fbf55'] },
    copy: {
      line: 'Waiting on the stem. Still awake at $(Get-Date -Format T)',
      ok: 'The mantis is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'It would not hold still. Copy it by hand:',
      label: 'A praying mantis: open settings'
    },
    markup: {
      scene: markup,
      art: `<svg class="art art-mantis" viewBox="0 0 64 44" aria-hidden="true">
        <path d="M32 40 L32 22" style="stroke: var(--ink)" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".6"/>
        <path d="M22 8 L42 8 L36 24 L32 30 L28 24Z" style="fill: var(--ink)" opacity=".88"/>
        <circle cx="25" cy="12" r="3.6" style="fill: var(--bg2)"/><circle cx="39" cy="12" r="3.6" style="fill: var(--bg2)"/>
        <path d="M27 6 C22 1 18 0 15 1 M37 6 C42 1 46 0 49 1" style="stroke: var(--ink)" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>
      </svg>`
    },
    setup() {
      scene = document.getElementById('mantis-scene');
      plant = document.getElementById('mt-plant');
      aimEl = scene.querySelector('.mt-aim');
      aimEl.style.transformOrigin = pct(NECK);
      scene.querySelector('.mt-turn').style.transformOrigin = pct(NECK);
      scene.querySelector('.mt-fore').style.transformOrigin = pct(SHOULDER);
      document.addEventListener('pointermove', point, { passive: true });
      document.addEventListener('pointerdown', point, { passive: true });
    },
    sync(state) {
      if (!state.active || !scene) { if (moveTimer || idleTimer || lastAim) clearAim(); return; }
      const stage = stageOf();
      if (stage !== lastStage) {
        lastStage = stage;
        for (let k = 1; k <= STAGES.length; k++) scene.classList.toggle(`mt-s${k}`, stage >= k);
      }
      const brown = brownAt(state.now);
      if (brown !== lastBrown) { lastBrown = brown; scene.style.setProperty('--mt-brown', brown); }
      if (!liveNow()) clearAim();
    },
    settle() { clearAim(); },
    leave() { clearAim(); }
  });
})();
