// Space: a slow nebula and star field seen from a drifting window. The date picks the constellation, the window shape frames the gas, and time awake fills the dark.
(() => {
  const app = Stillwake;
  const STAGES = [5, 15, 30, 60, 120];
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // A small fixed generator, so the sky is the same every time.
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const TINTS = ['#ffffff', '#dfe8ff', '#bcd0ff', '#fff1d6', '#ffd9b8'];

  function stars(count, rMin, rMax, alpha, opts = {}) {
    let out = '';
    for (let i = 0; i < count; i++) {
      const x = (rnd() * 1600).toFixed(0), y = (rnd() * 1000).toFixed(0);
      const r = (rMin + rnd() * (rMax - rMin)).toFixed(2);
      const c = TINTS[Math.floor(rnd() * TINTS.length)];
      const o = (alpha * (.55 + rnd() * .45)).toFixed(2);
      out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`;
      if (opts.glow && rnd() < .45) out += `<circle cx="${x}" cy="${y}" r="${(r * 3.2).toFixed(1)}" fill="${c}" opacity=".12"/>`;
    }
    return out;
  }
  const field = (inner) => `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg>`;

  seed = 7;   const starsBase = field(stars(170, .5, 1.1, .8) + stars(26, 1.2, 1.9, .9, { glow: true }));
  seed = 101; const starsMore = field(stars(130, .5, 1.2, .8) + stars(14, 1.3, 2, .95, { glow: true }));
  seed = 55;  const starsBright = field(stars(34, 1, 2.1, 1, { glow: true }));

  // Gas clouds: soft paths blurred once, painted in two palettes so the awake layer is simply a brighter copy.
  function nebula(P, id) {
    return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <filter id="sp-b1-${id}" filterUnits="userSpaceOnUse" x="-300" y="-300" width="2200" height="1600"><feGaussianBlur stdDeviation="46"/></filter>
        <filter id="sp-b2-${id}" filterUnits="userSpaceOnUse" x="-300" y="-300" width="2200" height="1600"><feGaussianBlur stdDeviation="22"/></filter>
        <radialGradient id="sp-dust-${id}"><stop offset="0" stop-color="${P.dust}" stop-opacity=".7"/><stop offset=".35" stop-color="${P.dust}" stop-opacity=".4"/><stop offset=".7" stop-color="${P.dust}" stop-opacity=".1"/><stop offset="1" stop-color="${P.dust}" stop-opacity="0"/></radialGradient>
        <radialGradient id="sp-core-${id}"><stop offset="0" stop-color="${P.core}" stop-opacity=".95"/><stop offset="1" stop-color="${P.core}" stop-opacity="0"/></radialGradient>
      </defs>
      <g filter="url(#sp-b1-${id})">
        <path d="M60 520 C140 300 380 180 600 250 C820 320 880 520 760 650 C640 790 360 830 200 740 C100 690 40 600 60 520Z" fill="${P.a}" opacity=".78"/>
        <path d="M520 360 C640 230 880 210 1010 330 C1120 440 1040 600 900 640 C740 680 560 590 520 360Z" fill="${P.b}" opacity=".7"/>
        <path d="M980 120 C1180 40 1470 120 1540 300 C1590 440 1440 520 1300 480 C1120 430 900 220 980 120Z" fill="${P.c}" opacity=".5"/>
        <path d="M260 800 C420 740 640 820 700 930 C560 1010 330 1000 240 930Z" fill="${P.c}" opacity=".45"/>
      </g>
      <g filter="url(#sp-b2-${id})">
        <path d="M200 470 C300 380 470 350 590 410 C690 460 650 560 540 600 C400 650 220 600 200 470Z" fill="${P.d}" opacity=".62"/>
        <path d="M640 330 C740 290 860 320 900 400 C930 470 850 520 760 500 C670 480 600 400 640 330Z" fill="${P.e}" opacity=".5"/>
        <path d="M1120 170 C1230 130 1380 180 1400 270 C1300 300 1160 270 1120 170Z" fill="${P.d}" opacity=".4"/>
      </g>
      <circle cx="650" cy="470" r="220" fill="url(#sp-core-${id})" opacity=".55"/>
      <ellipse cx="380" cy="660" rx="340" ry="70" transform="rotate(-6 380 660)" fill="url(#sp-dust-${id})"/><ellipse cx="970" cy="650" rx="240" ry="62" transform="rotate(38 970 650)" fill="url(#sp-dust-${id})"/>
    </svg>`;
  }
  const DIM = { a: '#3a2a6c', b: '#4a3a86', c: '#6a2c58', d: '#6a4aa6', e: '#8a5a9c', core: '#7a6ab8', dust: '#0a0716' };
  const GLOW = { a: '#5a3fa8', b: '#7a58c8', c: '#b0407a', d: '#a478ee', e: '#e282b8', core: '#c4acff', dust: '#0a0716' };

  function constellation(points, lines) {
    return `<svg viewBox="0 0 200 140" aria-hidden="true">
      <path d="${lines.map(l => l.map((p, i) => `${i ? 'L' : 'M'}${points[p][0]} ${points[p][1]}`).join(' ')).join(' ')}" fill="none" stroke="#a9c1ff" stroke-width=".7" opacity=".55" stroke-linejoin="round"/>
      ${points.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * 3}" fill="#bcd0ff" opacity=".16"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('')}
    </svg>`;
  }
  const CONS = {
    winter: constellation([[50, 22, 2.2], [148, 26, 2.6], [88, 66, 1.8], [101, 70, 1.8], [114, 74, 1.8], [62, 118, 2], [140, 114, 3], [100, 10, 1.4]], [[7, 0], [7, 1], [0, 2], [1, 4], [2, 3, 4], [2, 5], [4, 6]]),
    spring: constellation([[18, 40, 1.8], [52, 48, 1.8], [84, 60, 2], [114, 70, 2], [120, 102, 2], [166, 108, 1.8], [162, 72, 2.2], [150, 30, 2.6], [172, 14, 1.6], [136, 12, 1.5]], [[0, 1, 2, 3, 4, 5, 6, 3], [3, 7, 9], [7, 8]]),
    summer: constellation([[40, 18, 2.8], [60, 40, 1.8], [72, 62, 1.8], [82, 86, 2], [104, 106, 2], [132, 106, 1.8], [158, 92, 2.2], [166, 66, 2], [150, 54, 2.2]], [[0, 1, 2, 3, 4, 5, 6, 7, 8]]),
    autumn: constellation([[16, 78, 2], [52, 36, 2.6], [90, 74, 2], [128, 32, 2.4], [168, 66, 2], [60, 118, 1.8], [120, 120, 1.8], [100, 106, 1.5]], [[0, 1, 2, 3, 4], [2, 7, 6], [7, 5]])
  };
  const SEASON_NAME = { winter: 'Orion', spring: 'the Plough', summer: 'Scorpius', autumn: 'Cassiopeia' };

  const planetSvg = `<svg viewBox="0 0 260 200" aria-hidden="true">
    <defs>
      <radialGradient id="sp-pg" cx=".34" cy=".3" r=".85"><stop offset="0" stop-color="#f1c79a"/><stop offset=".45" stop-color="#c58a64"/><stop offset="1" stop-color="#6a3c4e"/></radialGradient>
      <radialGradient id="sp-ps" cx=".3" cy=".28" r=".95"><stop offset=".45" stop-color="#050818" stop-opacity="0"/><stop offset="1" stop-color="#050818" stop-opacity=".88"/></radialGradient>
      <clipPath id="sp-pc"><circle cx="130" cy="100" r="62"/></clipPath>
    </defs>
    <g fill="none" stroke-linecap="round" transform="rotate(-14 130 100)"><path d="M14 100 A116 24 0 0 1 246 100" stroke="#d8b49a" stroke-width="7" opacity=".4"/><path d="M30 100 A100 19 0 0 1 230 100" stroke="#b88a78" stroke-width="3" opacity=".35"/></g>
    <circle cx="130" cy="100" r="62" fill="url(#sp-pg)"/>
    <g clip-path="url(#sp-pc)">
      <path d="M60 70 Q130 56 200 74 L200 84 Q130 68 60 82Z" fill="#8a4a52" opacity=".42"/>
      <path d="M58 100 Q130 88 202 104 L202 116 Q130 100 58 114Z" fill="#f4d6b0" opacity=".38"/>
      <path d="M62 128 Q130 120 198 132 L198 140 Q130 130 62 140Z" fill="#7a3f55" opacity=".4"/>
    </g>
    <circle cx="130" cy="100" r="62" fill="url(#sp-ps)"/>
    <g fill="none" stroke-linecap="round" transform="rotate(-14 130 100)"><path d="M14 100 A116 24 0 0 0 246 100" stroke="#ecc9ae" stroke-width="7" opacity=".8"/><path d="M30 100 A100 19 0 0 0 230 100" stroke="#b88a78" stroke-width="3" opacity=".55"/></g>
  </svg>`;
  const moonSvg = (r, c) => `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="${r}" fill="${c}"/><circle cx="12" cy="8" r="${r * .9}" fill="#050818" opacity=".28"/></svg>`;
  const planet2Svg = `<svg viewBox="0 0 60 60" aria-hidden="true"><defs><radialGradient id="sp-p2" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#9fd0e0"/><stop offset=".6" stop-color="#4c7fa6"/><stop offset="1" stop-color="#1c2c52"/></radialGradient></defs><circle cx="30" cy="30" r="24" fill="url(#sp-p2)"/><path d="M10 26 Q30 18 52 28" fill="none" stroke="#e8f4f8" stroke-width="2.2" opacity=".35"/><circle cx="30" cy="30" r="24" fill="none" stroke="#bfe6f4" stroke-width="1" opacity=".18"/></svg>`;
  const satSvg = `<svg viewBox="0 0 40 20" aria-hidden="true"><rect x="16" y="6" width="8" height="8" rx="1.2" fill="#c8d2e6"/><rect x="2" y="7" width="12" height="6" fill="#4d6ea8"/><rect x="26" y="7" width="12" height="6" fill="#4d6ea8"/><path d="M14 10 H16 M24 10 H26" stroke="#c8d2e6" stroke-width="1"/><circle cx="20" cy="10" r="1.3" fill="#ffe6a0"/></svg>`;
  const rockSvg = `<svg viewBox="0 0 50 40" aria-hidden="true"><path d="M6 22 L14 8 L30 4 L44 14 L46 28 L32 36 L14 34Z" fill="#6f6660"/><path d="M14 8 L30 4 L44 14 L28 16Z" fill="#9a8f86" opacity=".7"/><circle cx="32" cy="24" r="4" fill="#4a423e"/><circle cx="18" cy="26" r="2.4" fill="#4a423e"/></svg>`;
  const galaxySvg = `<svg viewBox="0 0 160 80" aria-hidden="true"><defs><radialGradient id="sp-gx"><stop offset="0" stop-color="#fff2d8"/><stop offset=".25" stop-color="#cfa6e8" stop-opacity=".8"/><stop offset="1" stop-color="#6a4aa6" stop-opacity="0"/></radialGradient></defs><g transform="rotate(-18 80 40)"><ellipse cx="80" cy="40" rx="76" ry="15" fill="url(#sp-gx)" opacity=".75"/><ellipse cx="80" cy="40" rx="40" ry="7" fill="url(#sp-gx)"/></g></svg>`;
  const cometSvg = `<svg viewBox="0 0 200 24" aria-hidden="true"><defs><linearGradient id="sp-ct" x1="0" x2="1"><stop offset="0" stop-color="currentColor" stop-opacity="0"/><stop offset=".85" stop-color="currentColor" stop-opacity=".65"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><path d="M0 12 L190 7 Q200 12 190 17Z" fill="url(#sp-ct)"/><circle cx="192" cy="12" r="4.4" fill="#fff"/></svg>`;
  const shootSvg = `<svg viewBox="0 0 120 8" aria-hidden="true"><defs><linearGradient id="sp-sh" x1="0" x2="1"><stop offset="0" stop-color="#cfe0ff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><path d="M0 4 L116 1.4 L116 6.6Z" fill="url(#sp-sh)"/><circle cx="116" cy="4" r="2.4" fill="#fff"/></svg>`;

  const markup = `<div id="space-scene" class="scene" aria-hidden="true">
    <div class="sp-base"></div>
    <div class="sp-neb">${nebula(DIM, 'd')}</div>
    <div class="sp-neb sp-neb-b">${nebula(GLOW, 'g')}</div>
    <div class="sp-gal">${galaxySvg}</div>
    <div class="sp-stars">${starsBase}</div>
    <div class="sp-stars sp-more">${starsMore}</div>
    <div class="sp-stars sp-bright">${starsBright}</div>
    <div class="sp-con sp-con-winter">${CONS.winter}</div>
    <div class="sp-con sp-con-spring">${CONS.spring}</div>
    <div class="sp-con sp-con-summer">${CONS.summer}</div>
    <div class="sp-con sp-con-autumn">${CONS.autumn}</div>
    <div class="sp-p2">${planet2Svg}</div>
    <div class="sp-planet"><div class="sp-planet-in">${planetSvg}
      <div class="sp-moon sp-moon-a"><div class="sp-orbit">${moonSvg(7, '#c8c0d8')}</div></div>
      <div class="sp-moon sp-moon-b">${moonSvg(4.5, '#a89a92')}</div>
    </div></div>
    <div class="sp-sat"><div class="sp-sat-in">${satSvg}</div></div>
    <div class="sp-rock"><div class="sp-rock-in">${rockSvg}</div></div>
    <div class="sp-shoot"><div class="sp-shoot-in">${shootSvg}</div></div>
    <div class="sp-comet"><div class="sp-comet-in">${cometSvg}</div></div>
    <div class="sp-note" data-wallpaper="hidden"></div>
    <div class="sp-mute"></div>
  </div>`;

  let scene = null, note = null, lastStage = -1, lastKey = '', noteTimer = 0;

  const stageOf = () => STAGES.filter(m => app.sessionMs() / 6e4 >= m).length;
  const seasonOf = d => { const m = d.getMonth(); return m === 11 || m < 2 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn'; };

  // A tap on empty space names tonight's constellation and the weekday comet, for a few seconds.
  function tap(event) {
    if (!scene || !note || !app.isEmptySpace(event.target)) return;
    const s = app.state('space');
    if (!s.active) return;
    const season = scene.dataset.season;
    note.textContent = `${season[0].toUpperCase()}${season.slice(1)} sky \u00b7 ${SEASON_NAME[season]} \u00b7 ${DAYS[+scene.dataset.day]}'s comet`;
    scene.classList.add('sp-noted');
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => scene.classList.remove('sp-noted'), 6000);
  }

  Stillwake.theme('space', {
    catalog: { group: 'Living landscapes', brief: 'A slow nebula and star field from a drifting window. The date chooses the constellation, a ringed planet rises and sets, and more of the dark fills in the longer it stays awake.', colors: ['#050818', '#5a3fa8', '#e0966a'] },
    copy: {
      line: 'Drifting quietly. Still awake at $(Get-Date -Format T)',
      ok: 'A little starlight is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The stars would not hold still. Copy it by hand:',
      label: 'A ringed planet: open settings'
    },
    markup: {
      scene: markup,
      art: `<svg class="art art-space" viewBox="0 0 64 44" aria-hidden="true">
        <ellipse cx="32" cy="23" rx="27" ry="6.5" transform="rotate(-16 32 23)" fill="none" style="stroke: var(--ink)" stroke-width="2" opacity=".6"/>
        <circle cx="32" cy="22" r="12" style="fill: var(--ink)" opacity=".88"/>
        <path d="M6 23 A26 6.5 0 0 0 58 23" fill="none" style="stroke: var(--ink)" stroke-width="2.2" stroke-linecap="round" opacity=".9" transform="rotate(-16 32 23)"/>
        <circle cx="52" cy="8" r="1.6" style="fill: var(--ink)" opacity=".8"/>
      </svg>`
    },
    setup() {
      scene = document.getElementById('space-scene');
      note = scene.querySelector('.sp-note');
      document.addEventListener('pointerdown', tap, { passive: true });
    },
    sync(state) {
      if (!state.active || !scene) { if (noteTimer) { clearTimeout(noteTimer); noteTimer = 0; scene && scene.classList.remove('sp-noted'); } return; }
      const stage = stageOf();
      if (stage !== lastStage) {
        lastStage = stage;
        for (let k = 1; k <= STAGES.length; k++) scene.classList.toggle(`sp-s${k}`, stage >= k);
      }
      const season = seasonOf(state.now), day = state.now.getDay();
      const key = `${season}${day}`;
      if (key !== lastKey) { lastKey = key; scene.dataset.season = season; scene.dataset.day = day; }
    },
    settle() { clearTimeout(noteTimer); noteTimer = 0; if (scene) scene.classList.remove('sp-noted'); },
    leave() { clearTimeout(noteTimer); noteTimer = 0; if (scene) scene.classList.remove('sp-noted'); }
  });
})();
