// Mariposa: an original atlas-moth portrait, copper wings against a tropical night.
(() => {
  const STAGES = [5, 15, 30, 60, 120];
  const svg = (art, box = '0 0 600 440') => `<svg viewBox="${box}" aria-hidden="true">${art}</svg>`;
  const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const line = (d, color, width = 2, extra = '') => path(d, 'none', `stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}`);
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
  function moth(id, cls = '') {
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
    return `<div class="mp-moth ${cls}">
      <div class="mp-wing mp-left">${wing(id + '-l')}</div>
      <div class="mp-mirror"><div class="mp-wing mp-right">${wing(id + '-r')}</div></div>
      <div class="mp-body">${svg(`${line('M291 242L276 258L263 279M309 242L324 258L337 279M290 220L278 229L271 246M310 220L322 229L329 246M292 204L275 213M308 204L325 213', '#d1ad77', 2)}
        <ellipse cx="300" cy="237" rx="12" ry="39" fill="#8f6946"/><ellipse cx="300" cy="210" rx="17" ry="24" fill="#b59765"/>
        ${fur}<ellipse cx="300" cy="189" rx="12" ry="11" fill="#d0b580"/>
        <circle cx="290" cy="188" r="3.5" fill="#171c19"/><circle cx="310" cy="188" r="3.5" fill="#171c19"/>
        ${line('M296 236v26M304 236v26', '#d1ad77', 1)}`)}</div>
      <div class="mp-antenna mp-antenna-left">${antenna('left')}</div>
      <div class="mp-antenna mp-antenna-right">${antenna('right')}</div>
    </div>`;
  }
  const leaf = (x, y, angle, length, width, color) => `<g transform="translate(${x} ${y}) rotate(${angle})">
    ${path(`M0 0Q${length * .35} -${width} ${length} 0Q${length * .42} ${width * .8} 0 0Z`, color)}
    ${line(`M0 0Q${length * .45} -2 ${length} 0`, '#638575', 1, 'opacity=".45"')}</g>`;
  const branch = svg(`${line('M-40 383Q110 293 270 283Q392 266 650 343', '#201e19', 24)}
    ${line('M-40 377Q110 287 270 278Q392 261 650 337', '#68543a', 5)}
    ${line('M80 322Q65 275 12 259M388 286Q449 243 505 237M435 305Q495 323 542 299', '#342c20', 8)}
    ${leaf(15, 260, -38, 80, 23, '#315044')}${leaf(55, 288, -112, 73, 19, '#213c32')}
    ${leaf(503, 239, -27, 66, 17, '#385749')}${leaf(482, 247, -115, 54, 16, '#254035')}
    ${leaf(540, 299, -8, 56, 14, '#325043')}`);
  function forest() {
    let trunks = '', leaves = '';
    [[40, 38, 530], [133, 19, 600], [230, 13, 380], [1150, 17, 470], [1278, 28, 580], [1410, 47, 650]].forEach(([x, w, h], i) => {
      trunks += path(`M${x - w} 900Q${x + 12} ${h} ${x - w * .4} -30H${x + w * .3}Q${x + w} ${h} ${x + w} 900Z`, i % 2 ? '#132c25' : '#1a332b');
      trunks += line(`M${x} 710Q${x + 20} 480 ${x - 80} 340M${x} 460Q${x - 16} 300 ${x + 78} 160`, '#1a332b', w * .3);
    });
    [[-10, 830, -63, 240, 65], [90, 930, -88, 180, 45], [140, 865, -145, 220, 47],
      [1450, 825, -117, 245, 62], [1320, 925, -76, 180, 43], [1390, 750, -25, 150, 38],
      [50, 80, 31, 130, 38], [1380, 50, 150, 180, 47]].forEach((a, i) => { leaves += leaf(...a, i % 2 ? '#234338' : '#1c382f'); });
    return svg(`${trunks}${leaves}`, '0 0 1440 900');
  }
  const smallMoth = (color) => svg(`${path('M40 28Q17 0 5 9Q-1 24 35 33Q9 32 17 47Q29 56 40 35Q51 56 63 47Q71 32 45 33Q81 24 75 9Q63 0 40 28Z', color)}
    <ellipse cx="40" cy="32" rx="3" ry="13" fill="#c5aa7a"/>${line('M38 20l-6 -5M42 20l6 -5', '#c5aa7a', 1)}`, '0 0 80 60');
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
  const flies = [[17, 62, 0], [35, 71, 1], [74, 33, 2], [87, 68, 3], [9, 44, 4], [92, 28, 5], [80, 75, 6], [21, 76, 7]]
    .map(([x, y, i]) => `<div class="mp-firefly${i > 2 ? ' mp-growth' : ''}"${i > 2 ? ` data-arrival="${i < 6 ? 2 : 4}"` : ''} style="left:${x}%;top:${y}%;animation-delay:-${i * 1.7}s"></div>`).join('');
  let scene, lamp, lastStage = -1;
  function resetLamp() {
    if (!scene || !lamp) return;
    scene.dataset.lamp = 'on';
    lamp.setAttribute('aria-pressed', 'true');
    lamp.setAttribute('aria-label', 'Turn the forest lamp off');
  }
  Stillwake.theme('mariposa', {
    catalog: { group: 'Living landscapes', brief: 'An atlas moth opens copper wings in a tropical night. A small lamp draws quiet visitors as the session grows.', colors: ['#0b211c', '#99583f', '#e1c895'] },
    copy: {
      line: 'Copper wings in the lamplight. Still awake at $(Get-Date -Format T)',
      ok: 'The moth is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The moth slipped away. Copy it by hand:',
      label: 'An atlas moth: open settings'
    },
    markup: {
      scene: `<div id="mariposa-scene" class="scene" data-lamp="on">
        <!-- THESIS: A copper moth, not a blue butterfly. OWN-WORLD: Forest green, bark, ivory wing windows.
        STORY: Wake opens the wings; a separate lamp draws visitors. FIRST VIEWPORT: Large moth left, lamp right, clear central controls.
        FORM: Brief-pinned portrait, reframed above the controls on phones. -->
        <div class="mp-forest" aria-hidden="true">${forest()}</div>
        <div class="mp-moon" aria-hidden="true"></div><div class="mp-warm" aria-hidden="true"></div>
        <div class="mp-portrait" aria-hidden="true"><div class="mp-branch">${branch}</div>${moth('main')}</div>
        <div class="mp-lamp-halo" aria-hidden="true"></div>
        <div class="mp-lamp-art" aria-hidden="true">${svg(`${line('M40 -600V18', '#6d7055', 2)}
          ${line('M26 33Q22 5 40 5Q58 5 54 33', '#a29d75', 3)}
          ${path('M17 32H63L69 39H11Z', '#746548')}${path('M21 40H59L57 88H23Z', '#26372c', 'stroke="#a08a60" stroke-width="2"')}
          ${path('M26 44H54V83H26Z', '#dbb874', 'class="mp-lamp-glass"')}
          ${line('M39 40V88M19 89H61M14 94H66', '#a18a5c', 3)}`, '0 0 80 110')}</div>
        <div class="mp-visitors" aria-hidden="true">
          <div class="mp-small mp-small-first"><div class="mp-flutter">${smallMoth('#d5c898')}</div></div>
          <div class="mp-small mp-small-second mp-growth" data-arrival="1"><div class="mp-flutter">${smallMoth('#a18b6e')}</div></div>
          <div class="mp-small mp-small-third mp-growth" data-arrival="4">${smallMoth('#beb18b')}</div>
        </div>
        <div class="mp-fireflies" aria-hidden="true">${flies}</div>
        <div class="mp-flowers mp-growth" data-arrival="3" aria-hidden="true">${flowers}</div>
        <div class="mp-gecko mp-growth" data-arrival="4" aria-hidden="true">${gecko}</div>
        <div class="mp-second mp-growth" data-arrival="5" aria-hidden="true"><div class="mp-branch">${branch}</div>${moth('second', 'mp-moth-second')}</div>
      </div>`,
      dialog: '<button id="mp-lamp" class="scene" type="button" aria-label="Turn the forest lamp off" aria-pressed="true" data-wallpaper="hidden"></button>',
      art: `<svg class="art art-mariposa" viewBox="0 0 64 44" aria-hidden="true">${path('M32 18Q12 -1 3 7Q0 19 27 26Q7 23 13 36Q24 43 32 27Q40 43 51 36Q57 23 37 26Q64 19 61 7Q52 -1 32 18Z', '#a46a47')}
        ${line('M7 12L24 19M57 12L40 19M17 31l10 -3M47 31l-10 -3', '#e6c997', 2)}
        ${path('M19 13l4 7-7 1ZM45 13l-4 7 7 1Z', '#11251d')}<ellipse cx="32" cy="24" rx="3" ry="11" fill="#d8bd86"/></svg>`
    },
    setup() {
      scene = document.getElementById('mariposa-scene');
      lamp = document.getElementById('mp-lamp');
      lamp.addEventListener('click', () => {
        const state = Stillwake.state('mariposa');
        if (!state.active || !state.scenery || state.hidden || !state.awake) return;
        const on = scene.dataset.lamp !== 'on';
        scene.dataset.lamp = on ? 'on' : 'off';
        lamp.setAttribute('aria-pressed', String(on));
        lamp.setAttribute('aria-label', `Turn the forest lamp ${on ? 'off' : 'on'}`);
      });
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
      lamp.disabled = !state.active || !state.scenery || state.hidden || !state.awake;
      if (!state.awake || !state.active) resetLamp();
    },
    leave: resetLamp
  });
})();
