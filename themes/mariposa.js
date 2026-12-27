// Mariposa: atlas moths resting on a tropical forest floor, seen from above. The lamp is the settings button.
(() => {
  const STAGES = [5, 15, 30, 60, 120];
  const svg = (art, box = '0 0 600 440') => `<svg viewBox="${box}" aria-hidden="true">${art}</svg>`;
  const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const line = (d, color, width = 2, extra = '') => path(d, 'none', `stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}`);
  const fixed = value => value.toFixed(1);
  // A fixed seed keeps the forest floor the same on every load.
  function random(seed) {
    return () => {
      seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const WINDOW = 'M233 143Q208 101 185 103L191 165Q209 174 233 143Z';
  function wing(id) {
    const fore = 'M300 207C264 150 253 100 186 73C133 51 76 58 31 23C16 13 8 34 17 54C22 67 40 67 39 84C37 108 22 124 37 151C64 192 117 209 166 224C220 239 263 226 300 207Z';
    const hind = 'M297 208C254 212 231 201 191 215C136 233 91 254 91 300C91 328 116 341 132 329C145 351 169 350 183 337C202 354 220 344 229 330C248 339 268 317 276 287Z';
    return svg(`<defs><linearGradient id="mp-copper-${id}" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#bd7650"/><stop offset=".42" stop-color="#94503b"/><stop offset="1" stop-color="#522e2b"/></linearGradient>
      <linearGradient id="mp-hind-${id}"><stop stop-color="#bc7852"/><stop offset="1" stop-color="#713c32"/></linearGradient></defs>
      ${path(hind, `url(#mp-hind-${id})`, 'stroke="#dbad78" stroke-width="2"')}
      ${line('M290 217Q233 251 211 327M279 215Q211 232 170 327M259 214Q180 239 124 318', '#d4a177', 1, 'opacity=".45"')}
      ${line('M105 283Q177 315 257 280M106 290Q180 325 252 288', '#ebcd94', 3)}
      ${line('M108 302Q180 338 245 302', '#352526', 7)}
      ${line('M110 313Q169 345 237 313', '#d7a16c', 2)}
      ${path(fore + WINDOW, `url(#mp-copper-${id})`, 'fill-rule="evenodd" stroke="#ddb783" stroke-width="2"')}
      ${line('M28 52Q82 87 143 90Q237 91 292 199', '#34252a', 9)}
      ${line('M32 60Q83 94 141 97Q227 99 285 200', '#f1d5a2', 3)}
      ${line('M40 121Q98 169 161 183Q231 203 284 208', '#38292b', 13)}
      ${line('M38 133Q93 177 159 192Q218 211 276 213', '#edcea0', 3)}
      ${line('M45 146Q102 190 161 203Q218 222 263 219', '#d19365', 2)}
      ${line('M292 206Q218 162 145 142M275 185Q246 121 219 103M263 203Q160 116 57 92M235 215Q132 183 79 158', '#dba77d', 1, 'opacity=".55"')}
      ${line(WINDOW, '#f2d9af', 3)}
      ${path(WINDOW, '#ffe2a0', 'class="mp-window-light"')}
      ${path('M36 35Q63 54 90 63Q58 61 45 54Q32 50 36 35Z', '#edd2a0')}
      <ellipse cx="43" cy="45" rx="5" ry="3" fill="#211d22"/><circle cx="42" cy="44" r="1" fill="#f4d9aa"/>
      ${line('M25 31Q23 48 31 55M55 66Q82 74 107 75', '#d49763', 2)}
      ${Array.from({ length: 17 }, (_, i) => line(`M${62 + i * 11} ${163 + i * 3}l-4 6`, '#efce92', 1.2)).join('')}`);
  }
  function moth(id, extra = '') {
    let fur = '';
    for (let i = 0; i < 22; i++) {
      const y = 191 + i * 3.5, w = i < 9 ? 14 : 10;
      fur += line(`M${300 - w} ${y}l-5 -4M${300 + w} ${y}l5 -4`, i % 2 ? '#a98558' : '#e0c28b', 1.5);
    }
    const antenna = (side) => svg(`<g transform="${side === 'right' ? 'translate(600 0) scale(-1 1)' : ''}">
      ${line('M294 189Q289 165 269 150', '#e1c08c', 2)}
      ${Array.from({ length: 13 }, (_, i) => {
        const x = 270 + i * 1.8, y = 151 + i * 2.2, l = 8 - i * .35;
        return line(`M${x} ${y}l-${l} 2M${x} ${y}l2 -${l}`, '#d3b47e', 1.2);
      }).join('')}</g>`);
    return `<div class="mp-moth">
      <div class="mp-wing mp-left">${wing(id + '-l')}</div>
      <div class="mp-mirror"><div class="mp-wing mp-right">${wing(id + '-r')}</div></div>
      <div class="mp-body">${svg(`${line('M291 242L276 258L263 279M309 242L324 258L337 279M290 220L278 229L271 246M310 220L322 229L329 246M292 204L275 213M308 204L325 213', '#d1ad77', 2)}
        <ellipse cx="300" cy="237" rx="12" ry="39" fill="#8f6946"/><ellipse cx="300" cy="210" rx="17" ry="24" fill="#b59765"/>
        ${fur}<ellipse cx="300" cy="189" rx="12" ry="11" fill="#d0b580"/>
        <circle cx="290" cy="188" r="3.5" fill="#171c19"/><circle cx="310" cy="188" r="3.5" fill="#171c19"/>
        ${line('M296 236v26M304 236v26', '#d1ad77', 1)}`)}</div>
      <div class="mp-antenna mp-antenna-left">${antenna('left')}</div>
      <div class="mp-antenna mp-antenna-right">${antenna('right')}</div>${extra}
    </div>`;
  }
  const leaf = (x, y, angle, length, width, color) => `<g transform="translate(${x} ${y}) rotate(${angle})">
    ${path(`M0 0Q${length * .35} -${width} ${length} 0Q${length * .42} ${width * .8} 0 0Z`, color)}
    ${line(`M0 0Q${length * .45} -2 ${length} 0`, '#638575', 1, 'opacity=".4"')}</g>`;

  // What each moth rests on: a broad leaf or a stretch of fallen bark. Both reach well past the wings.
  const LEAVES = [['#1e4332', '#2d5a42'], ['#264a30', '#376a42'], ['#1b3b36', '#2a5a50'], ['#2f4a2c', '#46683a']];
  function perch(kind, tone, flip) {
    if (kind === 'bark') {
      let grooves = '';
      for (let i = 0; i < 9; i++) grooves += `M${-70 + i * 85} ${130 + (i % 3) * 10}Q${-48 + i * 85} 230 ${-70 + i * 85 + 14} ${330 - (i % 2) * 10}`;
      return svg(`${path('M-130 115H730Q760 225 730 335H-130Q-160 225 -130 115Z', '#352a22')}
        ${path('M-130 115H730Q742 150 740 170H-135Q-150 140 -130 115Z', '#4a3b2d')}
        ${line(grooves, '#1c1511', 5)}${line('M-110 150H720M-110 300H720', '#5a4836', 2, 'opacity=".5"')}
        ${path('M70 330Q95 360 140 345Q120 320 70 330Z', '#3e5a39')}${path('M470 120Q500 85 540 110Q520 135 470 120Z', '#3e5a39')}
        ${path('M520 250Q548 232 566 252Q548 272 520 250Z', '#1c1511')}`);
    }
    const [dark, light] = LEAVES[tone % LEAVES.length], sk = flip ? -1 : 1;
    let veins = '';
    for (let i = 0; i < 7; i++) {
      const y = 40 + i * 62;
      veins += `M300 ${y + 40}Q${300 + sk * 120} ${y + 6} ${300 + sk * (210 - i * 8)} ${y - 18}M300 ${y + 40}Q${300 - sk * 120} ${y + 6} ${300 - sk * (210 - i * 8)} ${y - 18}`;
    }
    return svg(`${path('M300 -70C560 -30 690 170 630 310C585 430 440 490 300 515C160 490 15 430 -30 310C-90 170 40 -30 300 -70Z', dark)}
      ${path('M300 -70C560 -30 690 170 630 310C585 430 440 490 300 515C300 300 300 100 300 -70Z', light, 'opacity=".38"')}
      ${line(veins, light, 3, 'opacity=".65"')}${line('M300 -70V520', '#8fb07a', 5, 'opacity=".6"')}
      ${line('M300 515Q318 560 292 610', dark, 9)}`);
  }

  // Overhead forest floor: moss, fallen sticks and leaf litter.
  function floor() {
    const rand = random(41);
    let moss = '', sticks = '', litter = '';
    for (let i = 0; i < 46; i++) {
      moss += `<ellipse cx="${fixed(rand() * 1440)}" cy="${fixed(rand() * 900)}" rx="${fixed(50 + rand() * 150)}" ry="${fixed(30 + rand() * 80)}" fill="${['#17372b', '#1c4030', '#132d24'][i % 3]}" opacity="${fixed(.25 + rand() * .3)}"/>`;
    }
    for (let i = 0; i < 7; i++) {
      const x = rand() * 1500 - 40, y = rand() * 900, len = 180 + rand() * 260, a = rand() * Math.PI, dx = Math.cos(a) * len, dy = Math.sin(a) * len;
      sticks += line(`M${fixed(x)} ${fixed(y)}q${fixed(dx / 2 + 14)} ${fixed(dy / 2 - 10)} ${fixed(dx)} ${fixed(dy)}`, '#241b15', 7 + rand() * 6) +
        line(`M${fixed(x + dx * .4)} ${fixed(y + dy * .4)}l${fixed(-dy * .25)} ${fixed(dx * .2)}`, '#2b2119', 4);
    }
    for (let i = 0; i < 70; i++) {
      litter += leaf(fixed(rand() * 1440), fixed(rand() * 900), fixed(rand() * 360), fixed(40 + rand() * 80), fixed(10 + rand() * 18), ['#1a3a2d', '#21402e', '#3a2c20', '#2d3b24', '#16322a'][i % 5]);
    }
    return `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${moss}${sticks}${litter}</svg>`;
  }

  const flower = (x, y, angle, size) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">
    ${line('M0 110Q-8 53 0 0', '#45634a', 4)}
    ${leaf(0, 56, -150, 37, 12, '#3c5c43')}${leaf(-2, 84, -35, 41, 13, '#304c3b')}
    ${Array.from({ length: 6 }, (_, i) => `<g transform="rotate(${i * 60})">${path('M0 6Q-18 -15 -6 -40Q4 -45 10 -30Q18 -9 0 6Z', i % 2 ? '#c6c8a4' : '#e1dfb5')}</g>`).join('')}
    <circle r="6" fill="#c8a65e"/>${line('M0 0l-3 -22M0 0l9 -20M0 0l-13 -17', '#e9d79e', 1)}</g>`;
  const flowers = svg(`${flower(57, 57, -12, .8)}${flower(138, 88, 17, .6)}${flower(203, 45, -3, .65)}`, '0 0 260 210');
  const gecko = svg(`${path('M87 66Q63 82 34 77Q10 73 7 91Q5 108 22 111Q8 99 18 92Q26 86 40 92Q74 102 104 79L126 72Q153 67 147 47Q137 32 118 41L102 54Z', '#84967b')}
    ${line('M99 56L80 40L64 42M98 75L99 94L116 101M68 73L56 54L45 55M60 87L50 105L36 108', '#84967b', 6)}
    ${line('M62 40l-4 -4M62 40l-4 4M115 101l5 -3M115 101l4 4M45 55l-5 -4M45 55l-5 4M36 108l-5 -3M36 108l-4 4', '#adbaa0', 2)}
    <circle cx="137" cy="48" r="5" fill="#c5cbaa"/><ellipse cx="138" cy="48" rx="1" ry="4" fill="#1e2c21"/>
    ${line('M117 58l15 -2M64 81l28 -10', '#53684f', 2)}`, '0 0 160 120');

  // [left %, top %, width vw, turn] on wide screens, then the same on phones.
  // arrival is the growth stage that brings the moth; flap marks the few that beat their wings while awake.
  const SPOTS = [
    { id: 'a', kind: 'leaf', tone: 0, arrival: 0, flap: 1, twitch: 1, d: [1, 5, 24, -20], m: [-13, 17, 38, -20] },
    { id: 'b', kind: 'leaf', tone: 1, arrival: 0, flap: 1, twitch: 1, d: [73, 7, 19, 26], m: [57, 16, 40, 24] },
    { id: 'c', kind: 'bark', tone: 0, arrival: 0, flap: 1, d: [75, 56, 21, -12], m: [63, 63, 34, -12] },
    { id: 'd', kind: 'leaf', tone: 2, arrival: 0, d: [2, 58, 18, 16], m: [-5, 63, 34, 16] },
    { id: 'e', kind: 'leaf', tone: 3, arrival: 1, flap: 1, d: [84, 30, 11, 66], m: [75, 45, 24, 66] },
    { id: 'f', kind: 'leaf', tone: 1, arrival: 4, flap: 1, d: [15, 36, 12, -52], m: [-2, 45, 26, -52] },
    { id: 'g', kind: 'leaf', tone: 0, arrival: 5, d: [24, 66, 15, -8], m: [33, 51, 28, -8] }
  ];
  const spots = SPOTS.map((s, i) => `<div class="mp-spot${s.arrival ? ' mp-growth' : ''}${s.flap ? ' mp-flap' : ''}${s.twitch ? ' mp-twitch' : ''}"${s.arrival ? ` data-arrival="${s.arrival}"` : ''}
    style="--x:${s.d[0]}%;--y:${s.d[1]}%;--w:${s.d[2]}vw;--r:${s.d[3]}deg;--mx:${s.m[0]}%;--my:${s.m[1]}%;--mw:${s.m[2]}vw;--mr:${s.m[3]}deg;--fd:-${fixed(i * 2.3)}s;--fs:${fixed(7.5 + i % 3 * 1.4)}s">
    <div class="mp-perch">${perch(s.kind, s.tone, i % 2)}</div>${moth(s.id)}</div>`).join('');

  const flies = [[17, 62, 0], [35, 71, 1], [74, 33, 2], [87, 68, 3], [9, 44, 4], [92, 28, 5], [80, 75, 6], [21, 76, 7]]
    .map(([x, y, i]) => `<div class="mp-firefly${i > 2 ? ' mp-growth' : ''}"${i > 2 ? ` data-arrival="${i < 6 ? 2 : 4}"` : ''} style="left:${x}%;top:${y}%;animation-delay:-${i * 1.7}s"></div>`).join('');
  let scene, lastStage = -1;
  Stillwake.theme('mariposa', {
    catalog: { group: 'Living landscapes', brief: 'Atlas moths rest on a tropical forest floor and open copper wings. The lamp is your settings button.', colors: ['#0b211c', '#99583f', '#e1c895'] },
    copy: {
      line: 'Copper wings in the lamplight. Still awake at $(Get-Date -Format T)',
      ok: 'The lamp is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The lamp went out. Copy it by hand:',
      label: 'A lamp: open settings'
    },
    markup: {
      scene: `<div id="mariposa-scene" class="scene">
        <!-- THESIS: Atlas moths in a field, like Makahiya but with wings. OWN-WORLD: dark forest floor, copper wings, ivory windows.
        STORY: Wake and the moths open and beat their wings; the lamp is settings. FIRST VIEWPORT: moths at the edges, controls clear.
        FORM: Hand-placed percentages that reflow on phones. -->
        <div class="mp-floor" aria-hidden="true">${floor()}</div>
        <div class="mp-glow" aria-hidden="true"></div>
        <div class="mp-field" aria-hidden="true">${spots}</div>
        <div class="mp-fireflies" aria-hidden="true">${flies}</div>
        <div class="mp-flowers mp-growth" data-arrival="3" aria-hidden="true">${flowers}</div>
        <div class="mp-gecko mp-growth" data-arrival="4" aria-hidden="true">${gecko}</div>
      </div>`,
      art: `<svg class="art art-mariposa" viewBox="0 0 64 44" aria-hidden="true">
        <circle class="mp-lamp-halo" cx="32" cy="24" r="22" fill="#f0c978"/>
        ${line('M32 1V8', '#a89463', 2)}${path('M21 13L26 8H38L43 13Z', '#7b6a47')}
        ${path('M23 13H41L44 33Q32 38 20 33Z', '#24372b', 'stroke="#b59d68" stroke-width="2"')}
        ${path('M25 15H39L41 31Q32 35 23 31Z', '#f0c978', 'class="mp-lamp-glass"')}
        ${path('M32 17Q26 25 32 31Q38 25 32 17Z', '#fff2c4', 'class="mp-lamp-flame"')}
        ${path('M18 34H46L43 40H21Z', '#7b6a47')}</svg>`
    },
    setup() {
      scene = document.getElementById('mariposa-scene');
    },
    sync(state) {
      if (!scene) return;
      const stage = state.awake ? STAGES.filter(m => Stillwake.sessionMs() >= m * 60000).length : 0;
      if (stage !== lastStage) {
        lastStage = stage;
        scene.querySelectorAll('[data-arrival]').forEach(el => {
          el.classList.toggle('mp-arrived', Number(el.dataset.arrival) <= stage);
        });
        scene.dataset.stage = String(stage);
      }
    }
  });
})();
