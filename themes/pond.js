// Pond: ripples around the circle, passing koi, and a pebble drop wherever you tap.
(() => {
  const app = Stillwake;
  const random = app.random;

  const KOI_COLORS = [
    ['#c99c73', '#ead8b7'], ['#b7cbd0', '#b98261'], ['#d6ccbb', '#7c928f'],
    ['#987b68', '#c8dbd1'], ['#afc6b1', '#d4b287']
  ];
  const KOI_MARKS = [
    'M60 11q8 4 5 9-8 2-12-3 1-6 7-6ZM38 14q8 0 9 6-7 5-13 0Z',
    'M30 15q12-7 24-5-5 9-16 11-7 0-8-6ZM66 14q6 0 6 5-6 4-8-1Z',
    'M38 12q5-2 6 3-2 4-6 2ZM52 19q7-3 9 1-3 6-8 3ZM65 11q4 0 4 4-4 2-6-1Z'
  ];
  function makeKoi(size) {
    const [body, patch] = KOI_COLORS[Math.floor(random(0, KOI_COLORS.length))];
    const marks = KOI_MARKS[Math.floor(random(0, KOI_MARKS.length))];
    const koi = app.wildlife.creature('koi', '0 0 84 36',
      `<path class="tail" d="M26 18C18 16 12 9 3 7q7 11 0 22c9-2 15-9 23-11Z" fill="${body}"/>
       <path d="M54 11q-8-10-17-8 3 7 9 10ZM54 25q-8 10-17 8 3-7 9-10Z" fill="${body}" opacity=".7"/>
       <path d="M22 18C32 10 50 7 68 11q13 3 13 7t-13 7C50 29 32 26 22 18Z" fill="${body}"/>
       <path d="${marks}" fill="${patch}"/>
       <circle cx="73" cy="17" r=".9" fill="#344747" opacity=".5"/>`);
    koi.style.width = `${size}px`;
    koi.style.marginTop = `${-size * 3 / 14}px`;
    koi.style.marginLeft = `${-size / 2}px`;
    koi.style.opacity = random(.25, .38);
    koi.style.setProperty('--tail-duration', `${random(2.8, 4.5)}s`);
    return koi;
  }

  let visitor = null, rippleLayer = null, touchKoi = null, touchKoiTimer = null;
  const touchRipples = new Map();

  function addKoi() {
    if (app.wildlife.layer.childElementCount || touchKoi) return;
    const size = random(32, 54), wave = random(2, 5), clearance = size * 3 / 14 + wave + 4;
    const btn = document.getElementById('toggle');
    const anchors = [
      [document.querySelector('header'), btn.parentElement],
      [btn.closest('main'), document.querySelector('footer')]
    ];
    const lanes = anchors.map(([above, below]) => [
      above.getBoundingClientRect().bottom + clearance,
      below.getBoundingClientRect().top - clearance
    ]).filter(([top, bottom]) => bottom >= top);
    if (!lanes.length) return;
    const [top, bottom] = lanes[Math.floor(random(0, lanes.length))];
    const koi = makeKoi(size);
    app.wildlife.cross(koi, { y: random(top, bottom), wave, duration: random(50000, 70000), heading: true });
  }

  const gentle = () => document.body.dataset.motion === 'gentle';
  function removeTouchKoi() {
    clearTimeout(touchKoiTimer);
    if (touchKoi) {
      touchKoi.getAnimations().forEach(animation => animation.cancel());
      touchKoi.remove();
      touchKoi = null;
    }
    touchKoiTimer = null;
  }
  function addTouchKoi(x, y) {
    removeTouchKoi();
    app.wildlife.layer.querySelectorAll('.koi').forEach(koi => {
      koi.getAnimations().forEach(animation => animation.cancel());
      koi.remove();
    });
    const koi = makeKoi(random(32, 44));
    const direction = x < innerWidth / 2 ? 1 : -1;
    const angle = direction === 1 ? 0 : Math.PI;
    koi.style.transform = `translate(${x}px, ${y}px) rotate(${angle}rad)`;
    rippleLayer.append(koi);
    touchKoi = koi;
    if (gentle()) {
      const distance = Math.min(80, Math.max(0, direction === 1 ? innerWidth - x - 24 : x - 24));
      const wave = Math.min(6, Math.max(0, Math.min(y, innerHeight - y) - 12));
      const opacity = Number(koi.style.opacity);
      const frames = Array.from({ length: 61 }, (_, i) => {
        const t = i / 60;
        const slope = Math.atan2(Math.cos(t * Math.PI) * wave * Math.PI, distance);
        const heading = direction === 1 ? slope : Math.PI - slope;
        return {
          transform: `translate(${x + direction * distance * t}px, ${y + Math.sin(t * Math.PI) * wave}px) rotate(${heading}rad)`,
          opacity: opacity * Math.min(1, .35 + t / .06, (1 - t) / .18)
        };
      });
      koi.animate(frames, { duration: 7000, fill: 'both' });
    }
    touchKoiTimer = setTimeout(removeTouchKoi, gentle() ? 7000 : 650);
  }
  function removeTouchRipple(ripple) {
    clearTimeout(touchRipples.get(ripple));
    touchRipples.delete(ripple);
    ripple.remove();
  }
  function tap(event) {
    const state = app.state('pond');
    if (!state.active || state.hidden || !state.scenery ||
        event.button !== 0 || event.detail === 0 || !app.isEmptySpace(event.target)) return;
    if (touchRipples.size >= 8) removeTouchRipple(touchRipples.keys().next().value);
    const ripple = document.createElement('span');
    ripple.className = 'touch-ripple';
    ripple.style.left = `${event.clientX}px`;
    ripple.style.top = `${event.clientY}px`;
    rippleLayer.append(ripple);
    touchRipples.set(ripple, setTimeout(() => removeTouchRipple(ripple), gentle() ? 1800 : 650));
    addTouchKoi(event.clientX, event.clientY);
  }

  app.theme('pond', {
    copy: {
      line: '*plink* a ripple crossed the pond at $(Get-Date -Format T), still awake',
      ok: 'Plink. A ripple is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The pebble slipped. Copy it by hand:',
      label: 'A pebble: open settings'
    },
    markup: {
      scene: '<div id="touch-ripples" class="scene" aria-hidden="true"></div>',
      orb: `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
          <filter id="wobble" x="-50%" y="-50%" width="200%" height="200%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="4" result="n"/>
            <feDisplacementMap in="SourceGraphic" in2="n" scale="22" xChannelSelector="R" yChannelSelector="G"/>
          </filter>
        </svg>
        <div class="ripples scene"><b></b><b></b><b></b><b></b></div>`,
      art: `<svg class="art art-pond" viewBox="0 0 64 44" aria-hidden="true">
        <defs>
          <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#6f7f84"/><stop offset="1" stop-color="#2f3b40"/>
          </linearGradient>
        </defs>
        <ellipse cx="32" cy="39" rx="26" ry="3.5" fill="#000" opacity=".25"/>
        <path d="M6 32c-2-9 6-19 17-22 8-2 17-1 24 4 6 4 11 11 9 18-1 4-6 5-12 5H17c-6 0-10-1-11-5z" fill="url(#pg)"/>
        <path d="M17 16c5-4 12-5 18-3" stroke="#a9b8bc" stroke-width="2" fill="none" stroke-linecap="round" opacity=".45"/>
      </svg>`
    },
    setup() {
      rippleLayer = document.getElementById('touch-ripples');
      visitor = app.wildlife.visitor({ selector: '.koi', arrive: addKoi, first: [18000, 32000], every: [75000, 110000] });
      document.addEventListener('click', tap);
    },
    sync({ active, awake, hidden, gentle, scenery }) {
      visitor.run(active && awake && !hidden && gentle && scenery);
    },
    settle() {
      touchRipples.forEach((timeout, ripple) => removeTouchRipple(ripple));
      removeTouchKoi();
    }
  });
})();
