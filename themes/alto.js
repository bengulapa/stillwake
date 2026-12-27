// Alto: sandstone and wind-cut dunes under a time-based sky, with a surfer while awake.
(() => {
  const app = Stillwake;
  // The path is handed to the compositor once, so no script runs while the surfer glides.
  const SURF_MS = 72000;
  let surfer, surfTrail, dunes, surfLength;
  let surfAnim = null, surfSize = '', surfProgress = .28;

  function surfFrameAt(progress, bounds) {
    const distance = progress * surfLength;
    const point = surfTrail.getPointAtLength(distance);
    const before = surfTrail.getPointAtLength(Math.max(0, distance - 2));
    const after = surfTrail.getPointAtLength(Math.min(surfLength, distance + 2));
    const scaleX = bounds.width / 1440, scaleY = bounds.height / 650;
    const angle = Math.atan2((after.y - before.y) * scaleY, (after.x - before.x) * scaleX);
    return { transform: `translate(${bounds.left + point.x * scaleX - 24}px,${bounds.top + point.y * scaleY - 39}px) rotate(${angle}rad)` };
  }

  function syncSurfer({ active, awake, hidden, gentle, scenery }) {
    const visible = awake && innerHeight > 740 && active && !hidden && scenery;
    if (surfAnim) surfProgress = (surfAnim.currentTime / SURF_MS) % 1;
    const bounds = visible && dunes.getBoundingClientRect();
    const size = bounds ? `${bounds.left},${bounds.top},${bounds.width},${bounds.height}` : '';
    if (size !== surfSize) {
      surfSize = size;
      surfAnim?.cancel();
      surfAnim = null;
      if (bounds) {
        surfAnim = surfer.animate(Array.from({ length: 241 }, (_, i) => surfFrameAt(i / 240, bounds)),
          { duration: SURF_MS, iterations: Infinity });
        surfAnim.currentTime = surfProgress * SURF_MS;
      }
    }
    if (gentle) surfAnim?.play();
    else surfAnim?.pause();
  }

  app.theme('alto', {
    catalog: { group: 'Living landscapes', brief: 'Wind-cut dunes and a small surfer beneath a changing sky.', colors: ['#d9b483', '#b78365', '#36334f'] },
    copy: {
      line: 'The dunes drift on. Still awake beneath the desert sky at $(Get-Date -Format T)',
      ok: 'A desert breeze is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The breeze slipped away. Copy it by hand:',
      label: 'A dune: open settings'
    },
    sky: {
      palette: [
        [0, '#182335', '#25354a', '#35445d'],
        [5, '#182335', '#25354a', '#35445d'],
        [5.5, '#756650', '#756650', '#756650'],
        [6, '#d8b98b', '#d8b98b', '#d8b98b'],
        [7, '#efcf95', '#f7dfae', '#fff0c4'],
        [9, '#c5dbe0', '#ead7ba', '#ecdfc5'],
        [15.5, '#c5dbe0', '#ead7ba', '#ecdfc5'],
        [17, '#dfb78f', '#eac39c', '#f3d5b0'],
        [18, '#bf977a', '#bf977a', '#bf977a'],
        [18.5, '#7c6868', '#7c6868', '#7c6868'],
        [19, '#55475d', '#615166', '#65576b'],
        [20.5, '#182335', '#25354a', '#35445d'],
        [24, '#182335', '#25354a', '#35445d']
      ],
      layers({ colours, lights, smooth }) {
        // Dune depth recedes near twilight so the footer remains readable as the ink changes.
        const depth = smooth((Math.max((Math.min(...lights) + .05) / .05,
          1.05 / (Math.max(...lights) + .05)) - 4.5) / 6);
        return ['far', 'mid', 'near'].map((name, k) =>
          [`--a-${name}`, colours[1].map(v => v * (1 - [.05, .14, .28][k] * depth))]);
      },
      finish({ colours, dark, shade, rgb }) {
        const sunlight = rgb('#fff0c4');
        return [['--a-sun', colours[2].map((v, k) => v + (sunlight[k] - v) * (dark ? shade : 0))]];
      }
    },
    stars: true,
    markup: {
      scene: `<div id="alto-scene" class="scene" aria-hidden="true">
        <svg class="alto-monument" viewBox="0 0 160 220">
          <path class="alto-far" d="M13 220 25 159 23 77 39 71 44 24 61 18 70 8 95 11 106 27 119 30 123 83 138 94 147 220Z"/>
          <path class="alto-mid" d="M76 10 95 11 106 27 119 30 123 83 138 94 147 220 102 220 92 106 81 67Z"/>
          <path class="alto-ridge" d="M44 24 72 27M25 106 79 103M31 154 91 158M105 38 108 76"/>
          <path class="alto-near" d="M0 220 15 202 48 208 74 199 103 206 137 198 160 220Z"/>
        </svg>
        <svg class="alto-dunes" viewBox="0 0 1440 650" preserveAspectRatio="none">
          <path class="alto-far" d="M0 186 90 156 179 162 218 147 260 109 292 107 316 72 346 74 377 112 413 118 464 158 557 179 679 154 750 172 843 181 893 156 920 157 940 124 985 114 1008 92 1067 100 1107 153 1178 174 1265 163 1328 146 1440 186V650H0Z"/>
          <path class="alto-mid" d="M-100 305C40 312 118 276 214 205C270 165 303 173 324 205C359 263 428 306 545 309C619 311 676 256 765 242C850 229 908 244 991 270C1093 302 1157 314 1240 267C1338 215 1408 176 1540 214V650H-100Z"/>
          <path class="alto-ridge" d="M-100 305C40 312 118 276 214 205C270 165 303 173 324 205C359 263 428 306 545 309C619 311 676 256 765 242C850 229 908 244 991 270C1093 302 1157 314 1240 267C1338 215 1408 176 1540 214"/>
          <path class="alto-wind" d="M245 212C295 230 316 278 393 301M294 248C327 282 361 303 411 317M1260 275C1314 246 1382 223 1448 225"/>
          <path class="alto-near" d="M-100 438C-18 430 85 355 216 365C266 369 287 413 363 430C471 455 554 380 670 390C725 394 738 426 796 438C874 453 915 403 1004 348C1071 306 1115 318 1159 339C1230 390 1253 450 1365 448C1435 445 1484 399 1540 389V650H-100Z"/>
          <path id="alto-trail" class="alto-ridge" d="M-100 438C-18 430 85 355 216 365C266 369 287 413 363 430C471 455 554 380 670 390C725 394 738 426 796 438C874 453 915 403 1004 348C1071 306 1115 318 1159 339C1230 390 1253 450 1365 448C1435 445 1484 399 1540 389"/>
          <path class="alto-wind" d="M679 406C729 409 747 446 806 462M711 431C751 455 779 474 831 474M1178 379C1217 410 1261 467 1333 473"/>
        </svg>
        <div id="alto-surfer"><svg viewBox="0 0 64 64">
          <g style="fill: var(--ink); opacity: .2">
            <circle cx="5" cy="54" r="1"/><circle cx="10" cy="58" r=".8"/><circle cx="15" cy="55" r="1.2"/>
          </g>
          <g fill="none" style="stroke: var(--ink)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="35" cy="16" r="4" style="fill: var(--ink)" stroke="none"/>
            <path d="M32 23 35 33 29 40 26 48M35 33 43 42 35 49M32 25 43 23M32 26 23 30"/>
            <path d="M16 52Q31 56 49 50" stroke-width="3.5"/>
            <path d="M31 22Q22 18 14 22T5 22" stroke-width="1.5"/>
          </g>
        </svg></div>
      </div>`,
      art: `<svg class="art art-alto" viewBox="0 0 64 44" aria-hidden="true">
        <circle cx="46" cy="12" r="6" style="fill: var(--h-glow); stroke: var(--ink); stroke-opacity: .5"/>
        <path d="M5 31C18 33 21 17 35 22S47 37 60 28M5 37C22 40 32 27 45 32S53 40 60 36" fill="none" style="stroke: var(--ink); stroke-opacity: .65" stroke-width="2" stroke-linecap="round"/>
      </svg>`
    },
    setup() {
      surfer = document.getElementById('alto-surfer');
      surfTrail = document.getElementById('alto-trail');
      dunes = document.querySelector('.alto-dunes');
      surfLength = surfTrail.getTotalLength();
      addEventListener('resize', () => syncSurfer(app.state('alto')));
    },
    sync: syncSurfer
  });
})();
