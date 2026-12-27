// Lookout: a fire-lookout hut above layered pine ridges, coloured by the hour.
(() => {
  const app = Stillwake;

  // A fixed seed, so the same trees stand on every visit.
  let seed = 7;
  const random = (from, to) => {
    seed = (seed * 48271) % 2147483647;
    return from + seed / 2147483647 * (to - from);
  };

  // A skyline through the given points, bristling with pines, filled down to the bottom.
  function ridge(points, [low, high], gap) {
    let d = `M0 300L0 ${points[0][1]}`;
    for (let i = 1; i < points.length; i++) {
      const [px, py] = points[i - 1], [x, y] = points[i];
      for (let at = px; at < x; ) {
        const step = Math.min(x - at, random(gap * .5, gap * 1.9));
        const ground = v => py + (y - py) * (v - px) / (x - px);
        const kind = random(0, 1);
        // Tall and narrow, ordinary, squat and broad, or a snag with a broken top.
        const height = random(low, high) * (kind < .2 ? random(.45, .65) : kind > .9 ? random(1.1, 1.3) : random(.8, 1.05));
        const lean = random(-.18, .18) * step, mid = at + step / 2 + lean;
        const tiers = kind < .35 ? 1 : kind < .75 ? 2 : 3;
        const broken = kind > .82 && kind < .9;
        let pts = `L${at.toFixed(1)} ${ground(at).toFixed(1)}`;
        for (let t = 0; t < tiers; t++) {
          const f = .5 - t * .17, w = step * random(.28, .5) * (1 + (tiers - t) * .12);
          pts += `L${(mid - w).toFixed(1)} ${(ground(mid) - height * f).toFixed(1)}L${(mid - w * .55).toFixed(1)} ${(ground(mid) - height * (f - .04)).toFixed(1)}`;
        }
        pts += broken
          ? `L${(mid - step * .06).toFixed(1)} ${(ground(mid) - height * .86).toFixed(1)}L${(mid + step * .05).toFixed(1)} ${(ground(mid) - height * .78).toFixed(1)}`
          : `L${mid.toFixed(1)} ${(ground(mid) - height).toFixed(1)}`;
        for (let t = tiers - 1; t >= 0; t--) {
          const f = .5 - t * .17, w = step * random(.28, .5) * (1 + (tiers - t) * .12);
          pts += `L${(mid + w * .55).toFixed(1)} ${(ground(mid) - height * (f - .04)).toFixed(1)}L${(mid + w).toFixed(1)} ${(ground(mid) - height * f).toFixed(1)}`;
        }
        d += pts;
        at += step;
      }
    }
    return `${d}L1440 ${points.at(-1)[1]}L1440 300Z`;
  }
  const layer = (name, path) => `<svg class="lk-ridge lk-${name}" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice"><path d="${path}"/></svg>`;

  const PANES = [[126, 112], [158, 112], [190, 112]];
  const panes = fill => PANES.map(([x, y]) => `<rect x="${x}" y="${y}" width="26" height="36" rx="1.5" ${fill}/>`).join('');

  // A small hut on stone piers, on a shoulder of rock, in a 340 x 360 box.
  const hut = () => `<svg viewBox="0 0 340 360">
    <path class="lk-rock" d="M0 360L30 322L62 306L78 262L104 250L116 212L150 204L232 206L252 232L280 244L292 290L320 318L340 360Z"/>
    <path class="lk-facet" d="M116 212L150 204L142 258L104 300L78 262L104 250ZM232 206L252 232L246 290L218 250Z"/>
    <g class="lk-rock">
      <path d="M118 176h8v50h-8ZM168 176h8v50h-8ZM222 176h8v50h-8Z"/>
      <path d="M110 208h24l3 8h-30ZM160 204h24l3 8h-30ZM214 206h24l3 8h-30Z"/>
      <path d="M100 170h148v9H100Z"/>
      <path d="M118 104h108v68H118Z"/>
      <path d="M94 108L164 58h16L250 108L244 113H100Z"/>
      <path d="M169 36h5v24h-5Z"/>
      <path d="M100 142h148v4H100ZM102 142h4v30h-4ZM242 142h4v30h-4ZM122 142h3v30h-3ZM222 142h3v30h-3Z"/>
    </g>
    ${panes('class="lk-pane"')}
    <path class="lk-rail" d="M100 144h148M104 142v30M244 142v30"/>
  </svg>`;

  // Lamplight, on its own layer so it can fade in.
  const lamp = () => `<svg viewBox="0 0 340 360">
    <defs><radialGradient id="lk-lampglow">
      <stop offset="0" stop-color="#ffc867" stop-opacity=".55"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/>
    </radialGradient></defs>
    <ellipse cx="171" cy="130" rx="120" ry="92" fill="url(#lk-lampglow)"/>
    ${panes('fill="#ffcf6e"')}
    <path d="M139 112v36M171 112v36M203 112v36M126 129h90" stroke="#7a4a1c" stroke-width="2.4" fill="none"/>
    <path d="M100 144h148" stroke="#3a2a1a" stroke-width="4" fill="none"/>
  </svg>`;

  const wisp = `<svg viewBox="0 0 80 120">
    <path d="M38 118C30 100 52 90 42 72C32 56 56 48 50 32C46 20 60 14 72 8" fill="none" stroke-width="7" stroke-linecap="round"/>
    <path d="M40 112C44 96 34 90 40 76C48 58 30 52 40 38" fill="none" stroke-width="3.5" stroke-linecap="round"/>
  </svg>`;

  const smoke = [0, 1, 2].map(i => `<div class="lk-puff lk-puff-${i}">${wisp}</div>`).join('');

  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const DEEP = [11, 22, 28];

  function followFooter() {
    const scene = document.getElementById('lookout-scene');
    const footer = document.querySelector('footer');
    // The near ground reaches the top of the footer, so its text always sits on the dark.
    function layout() {
      if (!app.state('lookout').active) return;
      const room = innerHeight - (footer.getBoundingClientRect().top + scrollY) + 8;
      const ground = Math.max(24, Math.min(room, innerHeight * .42));
      scene.style.setProperty('--lk-ground', `${Math.round(ground)}px`);
      // On short screens the ground cannot reach the footer, so it brings its own.
      footer.toggleAttribute('data-lk-backed', ground !== room);
    }
    addEventListener('resize', layout);
    const resized = new ResizeObserver(layout);
    document.querySelectorAll('header, main, footer').forEach(element => resized.observe(element));
    new MutationObserver(layout).observe(document.documentElement, { attributeFilter: ['data-theme'] });
    layout();
  }

  app.theme('lookout', {
    catalog: { group: 'Living landscapes', brief: 'A lonely lookout above layered pine ridges and shifting light.', colors: ['#e6b578', '#697d79', '#253b45'] },
    copy: {
      line: 'Keeping watch from the lookout. Still awake at $(Get-Date -Format T)',
      ok: 'The watch log is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The radio crackled. Copy it by hand:',
      label: 'A lookout hut: open settings'
    },
    sky: {
      // Night, pre-dawn, sunrise, midday, golden hour and sunset.
      palette: [
        [0, '#0a0d28', '#1b2150', '#283068'],
        [4.5, '#0a0d28', '#1b2150', '#283068'],
        [5.5, '#2e3163', '#6d5478', '#a87684'],
        [6.75, '#93a7cf', '#f6b98c', '#ffd9a8'],
        [9.5, '#86bbe0', '#d5e9e8', '#fff2cc'],
        [15.5, '#86bbe0', '#d5e9e8', '#fff2cc'],
        [17.5, '#9db0cc', '#f7c877', '#ffdf9a'],
        [19, '#66507f', '#c96a5c', '#ffb273'],
        [20.25, '#27265a', '#553c6c', '#7a5078'],
        [21.5, '#0a0d28', '#1b2150', '#283068'],
        [24, '#0a0d28', '#1b2150', '#283068']
      ],
      // The farthest ridge runs behind the words, so it counts towards the ink's contrast.
      layers: ({ colours: [, low] }) => [['--h-ridge1', mix(low, DEEP, .12)]],
      finish: ({ colours: [, low], dark }) => [
        ['--h-ridge2', mix(low, DEEP, .38)],
        ['--h-ridge3', mix(low, DEEP, .62)],
        ['--h-near', mix(low, DEEP, .87)],
        ['--h-mist', mix(low, [255, 255, 255], .28)],
        ['--h-halo', dark ? [255, 250, 240] : [8, 10, 30]]
      ]
    },
    stars: true,
    markup: {
      scene: `<div id="lookout-scene" class="scene" aria-hidden="true">
        ${layer('far', ridge([[0, 96], [180, 62], [360, 108], [560, 126], [760, 118], [940, 90], [1130, 54], [1300, 94], [1440, 72]], [8, 17], 13))}
        <div class="lk-smoke">${smoke}</div>
        <div class="lk-mist lk-mist-far"></div>
        ${layer('mid', ridge([[0, 128], [220, 170], [420, 140], [640, 182], [880, 166], [1080, 188], [1270, 138], [1440, 160]], [14, 30], 20))}
        <div class="lk-mist lk-mist-near"></div>
        ${layer('close', ridge([[0, 206], [160, 190], [380, 234], [600, 222], [820, 244], [1020, 220], [1240, 240], [1440, 214]], [22, 46], 27))}
        ${layer('front', ridge([[0, 232], [120, 254], [300, 284], [620, 292], [900, 286], [1180, 276], [1440, 262]], [24, 58], 33))}
        <div class="lk-hut">${hut()}<div class="lk-lamp">${lamp()}</div></div>
        <div class="lk-ground"></div>
        <div class="lk-rest"></div>
      </div>`,
      art: `<svg class="art art-lookout" viewBox="0 0 64 44" aria-hidden="true">
        <path d="M4 42L16 33L24 31H44L50 35L60 42Z" style="fill: var(--ink); fill-opacity: .7"/>
        <path d="M20 17L32 8h4L48 17Z M24 17h20v11H24Z M21 28h26v2H21Z M27 30h2v3h-2ZM39 30h2v3h-2Z" style="fill: var(--ink)"/>
        <path d="M27 19h5v6h-5ZM36 19h5v6h-5Z" fill="#ffcf6e"/>
      </svg>`
    },
    ready: followFooter
  });
})();
