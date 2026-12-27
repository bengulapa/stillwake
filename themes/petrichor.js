// Petrichor: a window in the first minutes of rain, with a warm streetlight and a dark pavement beyond.
(() => {
  const VIEW = 'viewBox="0 0 1200 750" preserveAspectRatio="xMaxYMid slice"';
  let seed = 11;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  // Distant buildings along the horizon: [x, width, roofline].
  const BUILDINGS = [[0, 92, 262], [92, 70, 284], [162, 112, 244], [274, 82, 290], [356, 132, 268], [488, 70, 298], [558, 102, 276],
    [660, 90, 302], [750, 112, 266], [862, 60, 296], [1062, 72, 286], [1134, 70, 258], [922, 140, 252]];
  // Lit windows stay inside their building, above the horizon and clear of the hills, trees and lamp posts; the two buildings behind the phone's button stay dark.
  const NOLIT = [10, 12];
  const lit = (i, c, r) => !NOLIT.includes(i) && ((i * 73 + c * 31 + r * 17 + i * c * 11) % 100) < 24;
  const blocked = (x, y) => ((x - 70) / 135) ** 2 + ((y - 300) / 64) ** 2 < 1 || ((x - 250) / 105) ** 2 + ((y - 312) / 50) ** 2 < 1 ||
    (x > 985 && x < 1012) || (x > 195 && x < 222);

  function windows(onlyLit) {
    let out = '';
    BUILDINGS.forEach(([x, w, top], i) => {
      for (let c = 0; c < Math.floor((w - 10) / 14); c++) for (let r = 0; r < 4; r++) {
        const wx = x + 8 + c * 14, wy = top + 9 + r * 15;
        if (onlyLit !== lit(i, c, r) || wy + 6 > 322 || blocked(wx + 2, wy + 3)) continue;
        out += `<rect x="${wx}" y="${wy}" width="5" height="6" rx=".8"/>`;
      }
    });
    return out;
  }
  const buildings = BUILDINGS.map(([x, w, top], i) => `<rect x="${x}" y="${top}" width="${w}" height="${345 - top}" fill="${i % 2 ? '#0e151b' : '#111a21'}"/>`).join('');

  const backdrop = `<svg class="pt-svg" ${VIEW}>
    <defs>
      <linearGradient id="pt-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1822"/><stop offset=".5" stop-color="#21303b"/><stop offset="1" stop-color="#34464f"/></linearGradient>
      <linearGradient id="pt-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#202b32"/><stop offset=".3" stop-color="#151d23"/><stop offset="1" stop-color="#090d10"/></linearGradient>
      <linearGradient id="pt-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fa9b6" stop-opacity="0"/><stop offset=".7" stop-color="#8fa9b6" stop-opacity=".2"/><stop offset="1" stop-color="#8fa9b6" stop-opacity="0"/></linearGradient>
      <radialGradient id="pt-glow"><stop offset="0" stop-color="#ffd698" stop-opacity=".7"/><stop offset=".22" stop-color="#ffc884" stop-opacity=".32"/><stop offset="1" stop-color="#ffc884" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1200" height="350" fill="url(#pt-sky)"/>
    <rect y="338" width="1200" height="412" fill="url(#pt-road)"/>
    ${buildings}
    <g fill="#18242d">${windows(false)}</g>
    <g fill="#0a1015"><ellipse cx="70" cy="300" rx="120" ry="52"/><ellipse cx="250" cy="312" rx="90" ry="38"/><rect x="62" y="300" width="9" height="50"/></g>
    <rect y="250" width="1200" height="100" fill="url(#pt-haze)"/>
    <rect y="338" width="1200" height="6" fill="#2a3943"/>
    <g fill="#8aa6b6" opacity=".04"><ellipse cx="330" cy="470" rx="240" ry="16"/><ellipse cx="700" cy="560" rx="300" ry="22"/><ellipse cx="190" cy="640" rx="260" ry="20"/><ellipse cx="860" cy="690" rx="220" ry="18"/></g>
    <g fill="#0a0f13"><rect x="997" y="200" width="6" height="146"/><path d="M1000 204Q1000 184 974 184" stroke="#0a0f13" stroke-width="5" fill="none"/><ellipse cx="968" cy="187" rx="15" ry="5"/>
      <rect x="208" y="300" width="4" height="48"/><ellipse cx="206" cy="299" rx="9" ry="3"/></g>
    <circle cx="968" cy="196" r="200" fill="url(#pt-glow)" opacity=".62"/>
    <circle cx="206" cy="304" r="90" fill="url(#pt-glow)" opacity=".38"/>
    <ellipse cx="968" cy="560" rx="62" ry="230" fill="url(#pt-glow)" opacity=".34"/>
    <ellipse cx="206" cy="470" rx="26" ry="110" fill="url(#pt-glow)" opacity=".2"/>
  </svg>`;

  // Awake: a second, brighter and warmer light fades in over the first.
  const warm = `<svg class="pt-svg" ${VIEW}>
    <defs><radialGradient id="pt-hot"><stop offset="0" stop-color="#fff0cf" stop-opacity=".95"/><stop offset=".08" stop-color="#ffd596" stop-opacity=".7"/><stop offset=".3" stop-color="#ffbf78" stop-opacity=".26"/><stop offset="1" stop-color="#ffbf78" stop-opacity="0"/></radialGradient></defs>
    <circle cx="968" cy="196" r="330" fill="url(#pt-hot)"/>
    <ellipse cx="968" cy="545" rx="95" ry="250" fill="url(#pt-hot)" opacity=".62"/>
    <circle cx="206" cy="304" r="130" fill="url(#pt-hot)" opacity=".5"/>
    <ellipse cx="206" cy="470" rx="40" ry="130" fill="url(#pt-hot)" opacity=".34"/>
  </svg>`;

  const litWindows = `<svg class="pt-svg pt-windows" ${VIEW}><g fill="#e3b06c" opacity=".78">${windows(true)}</g></svg>`;

  // Beads on the glass, grown from a fixed sequence so the pane is the same on every load.
  let beads = '';
  for (let i = 0; i < 120; i++) {
    const r = i < 14 ? 7 + rnd() * 4 : 1.6 + rnd() * rnd() * 5;
    beads += `<circle cx="${(rnd() * 1200).toFixed(1)}" cy="${(rnd() * 640).toFixed(1)}" r="${r.toFixed(1)}"/>`;
  }
  const beadLayer = `<svg class="pt-svg" ${VIEW}>
    <defs><radialGradient id="pt-bead" cx=".5" cy=".5" r=".5" fx=".34" fy=".3">
      <stop offset="0" stop-color="#fff0d8" stop-opacity=".62"/><stop offset=".35" stop-color="#a8c3d4" stop-opacity=".2"/><stop offset=".85" stop-color="#10181f" stop-opacity=".32"/><stop offset="1" stop-color="#d8e8f2" stop-opacity=".28"/>
    </radialGradient></defs>
    <g fill="url(#pt-bead)">${beads}</g>
  </svg>`;

  // Wiped patches, about the size of a hand: soft, uneven smears of clearer glass. [x, y, tilt, scale]
  const HANDS = [[180, 190, -24, 1], [1040, 360, 20, 1], [150, 430, 14, 1.05], [1070, 520, -18, .95], [320, 590, 26, 1], [880, 610, -22, 1]];
  const SMEAR = [[0, 0, 44, 58], [-30, 18, 22, 40], [26, -14, 20, 46], [6, 44, 30, 20]];

  function hand([x, y, tilt, s], grad) {
    return `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${s})" fill="url(#${grad})">` +
      SMEAR.map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('') + '</g>';
  }
  // A faint bright edge where the cloth passed, so a wipe reads as a wipe.
  const edge = ([x, y, tilt, s], slot) => `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${s})"><g fill="url(#pt-l${slot})"><ellipse cx="-14" cy="4" rx="34" ry="66"/><ellipse cx="18" cy="-6" rx="30" ry="60"/></g><path d="M-40-34Q-50 0-36 40" fill="none" stroke="#e8f1f7" stroke-opacity=".09" stroke-width="2" stroke-linecap="round"/></g>`;

  // The haze on the glass; each hand wipes a hole in it through a mask.
  function fog(slot, count) {
    return `<svg class="pt-svg" viewBox="0 0 1200 750" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="pt-h${slot}"><stop offset="0" stop-color="#000" stop-opacity=".12"/><stop offset=".5" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
        <radialGradient id="pt-l${slot}"><stop offset="0" stop-color="#dce9f1" stop-opacity=".16"/><stop offset=".6" stop-color="#dce9f1" stop-opacity=".07"/><stop offset="1" stop-color="#dce9f1" stop-opacity="0"/></radialGradient>
        <radialGradient id="pt-c${slot}"><stop offset="0" stop-color="#c4d3dd" stop-opacity=".16"/><stop offset="1" stop-color="#c4d3dd" stop-opacity="0"/></radialGradient>
        <linearGradient id="pt-f${slot}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d91a0" stop-opacity=".16"/><stop offset=".6" stop-color="#8ea2b0" stop-opacity=".26"/><stop offset="1" stop-color="#9db0bc" stop-opacity=".36"/></linearGradient>
        <mask id="pt-m${slot}" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="750"><rect width="1200" height="750" fill="#fff"/>${HANDS.slice(0, count).map(h => hand(h, `pt-h${slot}`)).join('')}</mask>
      </defs>
      <g mask="url(#pt-m${slot})"><rect width="1200" height="750" fill="url(#pt-f${slot})"/>
        <g fill="url(#pt-c${slot})"><ellipse cx="300" cy="260" rx="380" ry="150"/><ellipse cx="900" cy="430" rx="420" ry="170"/><ellipse cx="520" cy="620" rx="480" ry="150"/></g></g>
              ${HANDS.slice(0, count).map(h => edge(h, slot)).join('')}
    </svg>`;
  }

  // Drops: [left %, width factor, tail px, seconds at a calm pace, phase 0..1, group].
  const DROPS = [[6, 1.1, 190, 17, .15, 'b'], [17, .8, 150, 13, .7, 'b'], [29, 1.3, 230, 20, .4, 'b'], [38, .9, 170, 12, .9, 'b'],
    [52, 1.2, 210, 18, .05, 'b'], [63, .85, 160, 14, .55, 'b'], [74, 1.35, 240, 21, .3, 'b'], [88, 1, 180, 15, .8, 'b'],
    [11, .95, 160, 16, .5, 'x1'], [46, 1.1, 200, 19, .78, 'x1'], [81, .34, 320, 24, .2, 'x1 pt-rill'], [33, .3, 300, 27, .62, 'x5 pt-rill']];
  const drops = DROPS.map(([x, k, tail, d, ph, g]) =>
    `<i class="pt-drop pt-${g}" style="--x:${x}%;--k:${k};--tail:${tail}px;--d:${d};--ph:${ph}"></i>`).join('');

  const snail = `<svg viewBox="0 0 60 40" aria-hidden="true">
    <path d="M4 36c0-4 6-5 14-5h30c6 0 9 2 8 5Z" fill="#6c6759"/>
    <path d="M4 36c-1-8 1-13 3-16" stroke="#6c6759" stroke-width="3.4" stroke-linecap="round" fill="none"/>
    <path d="M6 20l-4-9M9 22l1-10" stroke="#6c6759" stroke-width="1.5" stroke-linecap="round"/><circle cx="1.8" cy="10.5" r="1.3" fill="#8a8574"/><circle cx="10" cy="11.5" r="1.3" fill="#8a8574"/>
    <circle cx="34" cy="21" r="15" fill="#5a4535"/><path d="M34 21m-3 0a3 3 0 1 1 3 3 6 6 0 1 1 6-6 10 10 0 1 1-10 10" stroke="#8a6a4e" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M26 12q6-4 12-2" stroke="#c9b79a" stroke-width="1.4" fill="none" opacity=".5"/>
  </svg>`;

  const frog = `<svg viewBox="0 0 80 54" aria-hidden="true">
    <path d="M6 52c-4-12 4-22 14-24 6-8 34-8 42 0 10 2 18 12 12 24Z" fill="#3b6347"/>
    <path d="M22 52c0-9 6-13 18-13s18 4 18 13Z" fill="#7c9a68"/>
    <path d="M10 52c-2-6 0-11 6-14M70 52c2-6 0-11-6-14" stroke="#2d4d37" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="26" cy="24" r="8" fill="#3b6347"/><circle cx="54" cy="24" r="8" fill="#3b6347"/>
    <circle cx="26" cy="23" r="5.4" fill="#d9b04e"/><circle cx="54" cy="23" r="5.4" fill="#d9b04e"/>
    <ellipse cx="26" cy="23" rx="1.8" ry="4.4" fill="#10140f"/><ellipse cx="54" cy="23" rx="1.8" ry="4.4" fill="#10140f"/>
    <circle cx="24.4" cy="20.6" r="1.1" fill="#fff" opacity=".8"/><circle cx="52.4" cy="20.6" r="1.1" fill="#fff" opacity=".8"/>
    <path d="M30 34q10 4 20 0" stroke="#24402e" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M18 34q6-6 14-4" stroke="#9fc08a" stroke-width="1.6" fill="none" opacity=".4"/>
  </svg>`;

  let scene = null, slots = [], current = -1, shown = -1;

  function paintFog(count) {
    const next = current === 0 ? 1 : 0;
    slots[next].innerHTML = fog(next, count);
    slots[next].classList.add('on');
    if (current >= 0) slots[current].classList.remove('on');
    current = next;
    shown = count;
  }

  Stillwake.theme('petrichor', {
    catalog: { group: 'Living landscapes', brief: 'A rainy window at dusk: beaded glass, a warm streetlight and slow drops that gather with the hours.', colors: ['#0f1822', '#ffcf85', '#8ea2b0'] },
    copy: {
      line: 'Rain on the glass. Still awake at $(Get-Date -Format T)',
      ok: 'The rain is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The glass fogged over. Copy it by hand:',
      label: 'A rainy window: open settings'
    },
    markup: {
      scene: `<div id="petrichor-scene" class="scene" aria-hidden="true">
        <div class="pt-layer">${backdrop}</div>
        <div class="pt-layer pt-warm">${warm}</div>
        <div class="pt-layer pt-lit">${litWindows}</div>
        <div class="pt-puddle pt-puddle-1"><i class="pt-ripple"></i></div>
        <div class="pt-puddle pt-puddle-2"><i class="pt-ripple"></i></div>
        <div class="pt-creature pt-snail">${snail}</div>
        <div class="pt-creature pt-frog">${frog}</div>
        <div class="pt-layer">${beadLayer}</div>
        <div class="pt-fog"></div><div class="pt-fog"></div>
        <div class="pt-streaks"></div>
        <div class="pt-rain">${drops}</div>
        <div class="pt-frame"></div>
        <div class="pt-sill"></div>
      </div>`,
      art: `<svg class="art art-petrichor" viewBox="0 0 64 44" aria-hidden="true">
        <rect x="14" y="3" width="36" height="38" rx="3" fill="none" stroke="var(--ink)" stroke-width="3"/>
        <path d="M32 3v38M14 22h36" stroke="var(--ink)" stroke-width="2" opacity=".5"/>
        <path d="M23 9c2 3 3 5 3 7a3 3 0 0 1-6 0c0-2 1-4 3-7ZM42 26c2 3 3 5 3 7a3 3 0 0 1-6 0c0-2 1-4 3-7Z" style="fill: var(--ink)"/>
      </svg>`
    },
    setup() {
      scene = document.getElementById('petrichor-scene');
      slots = [...scene.querySelectorAll('.pt-fog')];
      paintFog(0);
    },
    // The weekday sets the rain's tempo and the time awake sets the growth; neither is stored.
    sync(state) {
      if (!state.active || !scene) return;
      const day = String(state.now.getDay());
      if (scene.dataset.day !== day) scene.dataset.day = day;
      const minutes = Stillwake.sessionMs() / 6e4;
      const stage = [5, 15, 30, 60, 120].filter(m => minutes >= m).length;
      if (scene.dataset.stage !== String(stage)) {
        scene.dataset.stage = stage;
        for (let k = 1; k <= 5; k++) scene.classList.toggle(`pt-s${k}`, stage >= k);
      }
      const hands = Math.min(HANDS.length, Math.floor(minutes / 60) * 3);
      if (hands !== shown) paintFog(hands);
    }
  });
})();
