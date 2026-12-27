// Hours: the sky follows the clock, with birds by day and stars by night.
(() => {
  const app = Stillwake;
  const random = app.random;

  // Wing shapes through one beat: raised, stretched on the downstroke, lowered, folded on the way up.
  const [UP, LEVEL, DOWN, FOLD, GLIDE] = [
    'M31 20C30 12 25 4 14 1C19 8 19 15 19 21Z',
    'M31 20C29 17 22 15 6 15C13 19 17 21 19 21Z',
    'M31 20C30 27 25 35 15 39C18 32 18 26 19 21Z',
    'M31 20C29 16 24 15 12 21C16 21 18 21 19 21Z',
    'M31 20C30 16 23 10 8 9C14 15 17 19 19 21Z'
  ];
  // Three beats, then a short glide.
  const BEATS = [UP, LEVEL, DOWN, FOLD, UP, LEVEL, DOWN, FOLD, UP, LEVEL, DOWN, FOLD, UP, GLIDE, GLIDE, UP].join(';');
  const BEAT_TIMES = [0, .06, .12, .18, .24, .3, .36, .42, .48, .54, .6, .66, .72, .79, .94, 1].join(';');

  function addFlock() {
    const y = innerHeight * random(.1, .36);
    const duration = random(15000, 22000);
    const count = Math.floor(random(2, 6));
    const leftward = Math.random() < .5;
    for (let i = 0; i < count; i++) {
      const begin = -random(0, 3);
      const wing = `<path d="${UP}"><animate attributeName="d" values="${BEATS}" keyTimes="${BEAT_TIMES}" dur="3s" begin="${begin}s" repeatCount="indefinite"/></path>`;
      const bird = app.wildlife.creature('bird', '0 0 48 40',
        `<g${leftward ? ' transform="matrix(-1 0 0 1 48 0)"' : ''}>
           <g transform="translate(4 -1)" opacity=".55">${wing}</g>
           <path d="M4 17L16 19C22 17 30 16 35 18C38 16 42 17 42 20L47 21L41 22C36 25 24 25 16 22L4 24L9 20.5Z"/>
           ${wing}
         </g>`);
      bird.style.width = `${random(30, 40)}px`;
      bird.style.opacity = random(.4, .6);
      app.wildlife.cross(bird, { y: y + random(-28, 28), wave: random(8, 20), duration: duration + random(-900, 900), delay: i * random(250, 600), leftward });
    }
  }

  let visitor = null;

  app.theme('hours', {
    catalog: { group: 'Living landscapes', brief: 'An open sky that follows your clock, from amber to stars.', colors: ['#d7a46d', '#a8c8df', '#202744'] },
    copy: {
      line: 'The hours drift by. Still awake at $(Get-Date -Format T)',
      ok: 'The sand has turned. A keep-alive script is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The sand got stuck. Copy it by hand:',
      label: 'An hourglass: open settings'
    },
    sky: {
      // Day and night are sampled from screenshots of Messenger's "Our Places" theme.
      palette: [
        [0, '#000000', '#01015e', '#161672'],
        [5, '#000000', '#01015e', '#161672'],
        [5.5, '#77613d', '#77613d', '#77613d'],
        [6, '#dbac58', '#e0af5e', '#e3b363'],
        [7, '#f5d58a', '#ffe6aa', '#fff2c7'],
        [9, '#60baef', '#ccf4fe', '#d1f0df'],
        [15.5, '#60baef', '#ccf4fe', '#d1f0df'],
        [16.5, '#fbe5b4', '#f3c6a0', '#fff4d6'],
        [17.5, '#f5c08e', '#e59c90', '#ffdfb0'],
        [18.2, '#a26756', '#a26756', '#a26756'],
        [18.7, '#9c4f4a', '#623250', '#a85c4e'],
        [20, '#4f385c', '#2a2342', '#6d4a70'],
        [21.5, '#000000', '#01015e', '#161672'],
        [24, '#000000', '#01015e', '#161672']
      ]
    },
    stars: true,
    markup: {
      art: `<svg class="art art-hours" viewBox="0 0 64 44" aria-hidden="true">
        <path d="M22 7c0 9 8 11 8 15s-8 6-8 15h20c0-9-8-11-8-15s8-6 8-15Z" style="fill: var(--h-glow); fill-opacity: .5; stroke: var(--ink); stroke-opacity: .5" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M26 13h12c-1 3-4 5-6 8-2-3-5-5-6-8ZM24 36c1-4 5-6 8-7 3 1 7 3 8 7Z" style="fill: var(--ink); fill-opacity: .35"/>
        <path d="M19 6h26M19 38h26" style="stroke: var(--ink); stroke-opacity: .6" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`
    },
    setup() {
      visitor = app.wildlife.visitor({ selector: '.bird', arrive: addFlock, first: [18000, 32000], every: [80000, 140000] });
    },
    sync({ active, awake, hidden, gentle, scenery, now }) {
      visitor.run(active && awake && !hidden && gentle && scenery && !app.sky.isNight(now));
    }
  });
})();
