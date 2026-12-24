(() => {
  const btn = document.getElementById('toggle');
  const statusEl = document.getElementById('status');
  const timerEl = document.getElementById('timer');
  const statsEl = document.getElementById('stats');

  const notice = document.getElementById('notice');
  const pad = n => String(n).padStart(2, '0');
  const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const message = error => error instanceof Error ? error.message : String(error);
  let wakeLock = null, requested = false, pending = false, releasing = false, revision = 0;
  let accountedAt = null, sessionMs = 0, lastSaved = 0, timer = null, failure = '';
  let history = {};

  function readSetting(key) {
    try { return localStorage.getItem(key); }
    catch (error) {
      notice.textContent = `Browser storage is unavailable. Changes will last only on this page. ${message(error)}`;
      return null;
    }
  }

  function saveSetting(key, value) {
    try { localStorage.setItem(key, value); }
    catch (error) {
      notice.textContent = `Could not save locally. Keep-awake controls still work. ${message(error)}`;
      document.getElementById('settings-notice').textContent = notice.textContent;
    }
  }

  const savedHistory = readSetting('nosleep-log');
  if (savedHistory !== null) {
    try {
      const parsed = JSON.parse(savedHistory);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) ||
          !Object.entries(parsed).every(([key, value]) => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || typeof value !== 'number' || !Number.isFinite(value) || value < 0) return false;
            const [year, month, day] = key.split('-').map(Number);
            return dayKey(new Date(year, month - 1, day)) === key;
          })) throw new Error('Invalid usage-history format.');
      history = parsed;
    } catch (error) {
      notice.textContent = `Saved usage history could not be read. New usage will be tracked separately. ${message(error)}`;
    }
  }

  // Attribute each acquired interval to local calendar days, including overnight sessions.
  function checkpoint(now = Date.now(), persist = false) {
    if (wakeLock && accountedAt !== null) {
      let cursor = accountedAt;
      while (cursor < now) {
        const date = new Date(cursor);
        const midnight = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1).getTime();
        const end = Math.min(midnight, now);
        const elapsed = end - cursor;
        const key = dayKey(date);
        history[key] = (history[key] || 0) + elapsed / 1000;
        sessionMs += elapsed;
        cursor = end;
      }
      accountedAt = now;
      if (persist || now - lastSaved >= 15000) {
        saveSetting('nosleep-log', JSON.stringify(history));
        lastSaved = now;
      }
    }
  }

  function renderStats() {
    const now = new Date();
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
    let week = 0;
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      week += history[dayKey(date)] || 0;
    }
    const minutes = Math.floor(week / 60);
    statsEl.textContent = `Today: ${Math.floor((history[dayKey(now)] || 0) / 60)} min | This Week: ${Math.floor(minutes / 60)} hr ${minutes % 60} min`;
  }

  function renderState() {
    const held = wakeLock !== null;
    document.body.classList.toggle('on', held);
    btn.setAttribute('aria-pressed', String(held));
    btn.setAttribute('aria-busy', String(pending || releasing));
    btn.disabled = releasing;
    btn.textContent = releasing ? 'resting' : held ? 'awake' : pending ? 'cancel' : requested ? 'retry' : 'rest';
    btn.setAttribute('aria-label', held ? 'Allow the screen to sleep' : pending ? 'Cancel wake-lock request' : 'Keep the screen awake');
    statusEl.textContent = failure || (releasing ? 'Releasing the wake lock.' :
      held ? 'The screen will stay awake. Tap to let it rest.' :
      pending ? 'Asking the browser to stay awake. Tap to cancel.' :
      requested ? 'Wake lock paused or released. Return to this tab or tap to retry.' :
      'Tap to keep the screen awake');
    statusEl.classList.toggle('is-error', Boolean(failure || (requested && !held && !pending && !releasing)));
    syncWildlife();
    update();
  }

  const wildlife = document.getElementById('wildlife');
  const stars = document.getElementById('hours-stars');
  const random = (min, max) => min + Math.random() * (max - min);
  let wildlifeTheme = null, wildlifeTimer = null;
  const surfer = document.getElementById('alto-surfer');
  const surfTrail = document.getElementById('alto-trail');
  const dunes = document.querySelector('.alto-dunes');
  const surfLength = surfTrail.getTotalLength();
  // The path is handed to the compositor once, so no script runs while the surfer glides.
  const SURF_MS = 72000;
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

  function syncSurfer() {
    const visible = wakeLock && innerHeight > 740 && document.documentElement.dataset.theme === 'alto' &&
      !document.hidden && document.body.dataset.showScenery !== 'false';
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
    if (document.body.dataset.motion === 'gentle') surfAnim?.play();
    else surfAnim?.pause();
  }
  window.addEventListener('resize', syncSurfer);

  // Moves an element along a gentle wave from one side of the window to the other.
  function cross(el, { y, wave, duration, delay = 0, heading, leftward = Math.random() < .5 }) {
    const width = innerWidth + 240;
    const phase = random(0, Math.PI * 2);
    const at = t => [(leftward ? 1 - t : t) * width - 120, y + Math.sin(phase + t * Math.PI * 2) * wave];
    const frames = Array.from({ length: 121 }, (_, i) => {
      const t = i / 120;
      const [x, top] = at(t);
      const slope = Math.atan2(Math.cos(phase + t * Math.PI * 2) * wave * Math.PI * 2, width);
      // Keep leftward headings continuous across pi instead of interpolating a full turn.
      const angle = heading ? (leftward ? Math.PI - slope : slope) : 0;
      return { transform: `translate(${x}px, ${top}px) rotate(${angle}rad)`,
        opacity: Number(el.style.opacity) * Math.min(1, t / .08, (1 - t) / .08) };
    });
    wildlife.append(el);
    el.animate(frames, { duration, delay, fill: 'both' }).onfinish = () => el.remove();
  }

  function creature(className, viewBox, markup) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    el.setAttribute('class', className);
    el.setAttribute('viewBox', viewBox);
    el.innerHTML = markup;
    return el;
  }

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
    const koi = creature('koi', '0 0 84 36',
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

  function addKoi() {
    if (wildlife.childElementCount || touchKoi) return;
    const size = random(32, 54), wave = random(2, 5), clearance = size * 3 / 14 + wave + 4;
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
    cross(koi, { y: random(top, bottom), wave, duration: random(50000, 70000), heading: true });
  }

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
      const bird = creature('bird', '0 0 48 40',
        `<g${leftward ? ' transform="matrix(-1 0 0 1 48 0)"' : ''}>
           <g transform="translate(4 -1)" opacity=".55">${wing}</g>
           <path d="M4 17L16 19C22 17 30 16 35 18C38 16 42 17 42 20L47 21L41 22C36 25 24 25 16 22L4 24L9 20.5Z"/>
           ${wing}
         </g>`);
      bird.style.width = `${random(30, 40)}px`;
      bird.style.opacity = random(.4, .6);
      cross(bird, { y: y + random(-28, 28), wave: random(8, 20), duration: duration + random(-900, 900), delay: i * random(250, 600), leftward });
    }
  }

  function syncWildlife(now = new Date()) {
    syncSurfer();
    sense.sync();
    const theme = document.documentElement.dataset.theme;
    const enabled = wakeLock && !document.hidden && document.body.dataset.motion === 'gentle' &&
      document.body.dataset.showScenery !== 'false';
    const night = now.getHours() < 6 || now.getHours() >= 19;
    stars.classList.toggle('night', night);
    if (enabled && (theme === 'hours' || theme === 'alto')) {
      if (!stars.childElementCount) {
        for (let i = 0; i < 32; i++) {
          const star = document.createElement('i');
          star.className = 'sky-star';
          star.style.left = `${random(3, 97)}%`;
          star.style.top = `${random(3, 62)}%`;
          star.style.setProperty('--size', `${random(1, 2.4)}px`);
          star.style.setProperty('--duration', `${random(5, 11)}s`);
          star.style.setProperty('--delay', `${-random(0, 11)}s`);
          stars.append(star);
        }
      }
    } else stars.replaceChildren();
    const active = enabled && (theme === 'pond' || (theme === 'hours' && !night)) ? theme : null;
    if (active === wildlifeTheme) return;
    wildlifeTheme = active;
    clearTimeout(wildlifeTimer);
    wildlife.replaceChildren();
    if (!active) return;
    const visit = () => {
      if (active === 'pond') addKoi(); else addFlock();
      wildlifeTimer = setTimeout(visit, active === 'pond' ? random(75000, 110000) : random(80000, 140000));
    };
    wildlifeTimer = setTimeout(visit, random(18000, 32000));
  }
  window.addEventListener('resize', () => {
    wildlifeTheme = null;
    syncWildlife(shownTime());
  });

  async function acquire() {
    if (!requested || wakeLock || pending || document.visibilityState !== 'visible') return;
    if (!navigator.wakeLock || typeof navigator.wakeLock.request !== 'function') {
      failure = 'Screen Wake Lock is unavailable here. Try a supported browser on HTTPS or localhost.';
      renderState();
      return;
    }
    const attempt = ++revision;
    pending = true;
    failure = '';
    renderState();
    try {
      const lock = await navigator.wakeLock.request('screen');
      if (attempt !== revision || !requested || document.visibilityState !== 'visible') {
        await lock.release();
        return;
      }
      if (lock.released) throw new Error('The browser released the wake lock before it became active.');
      wakeLock = lock;
      accountedAt = Date.now();
      lock.addEventListener('release', () => {
        if (wakeLock !== lock) return;
        checkpoint(Date.now(), true);
        wakeLock = null;
        accountedAt = null;
        renderState();
      }, { once: true });
    } catch (error) {
      if (attempt === revision) failure = `Could not keep awake: ${message(error)} Tap to retry.`;
      else notice.textContent = `A cancelled wake-lock request could not be cleaned up: ${message(error)}`;
    } finally {
      if (attempt === revision) {
        pending = false;
        renderState();
      }
    }
  }

  async function releaseHeld() {
    const lock = wakeLock;
    if (!lock) return;
    checkpoint(Date.now(), true);
    releasing = true;
    renderState();
    try {
      await lock.release();
      if (wakeLock === lock) {
        wakeLock = null;
        accountedAt = null;
      }
    } catch (error) {
      requested = true;
      failure = `Could not release the wake lock: ${message(error)} Tap to try stopping again.`;
    } finally {
      releasing = false;
      renderState();
    }
  }

  btn.addEventListener('click', async () => {
    if (releasing) return;
    if (wakeLock || pending) {
      requested = false;
      revision++;
      pending = false;
      failure = '';
      await releaseHeld();
      renderState();
    } else {
      if (!requested) sessionMs = 0;
      requested = true;
      await acquire();
    }
  });

  document.addEventListener('visibilitychange', async () => {
    const hidden = document.visibilityState !== 'visible';
    document.body.classList.toggle('hidden-page', hidden);
    if (hidden) {
      clearTouchRipples();
      revision++;
      pending = false;
      await releaseHeld();
    } else if (!releasing) {
      await acquire();
    }
    scheduleUpdates();
    renderState();
  });

  window.addEventListener('pagehide', () => {
    clearTouchRipples();
    checkpoint(Date.now(), true);
    requested = false;
    revision++;
    pending = false;
    clearInterval(timer);
    void releaseHeld();
  });
  window.addEventListener('pageshow', scheduleUpdates);

  const clockEl = document.getElementById('clock');
  const dateEl = document.getElementById('date');
  const BROWSER_TINT = {
    Edge: [-7, 3, 5], Firefox: [7, -1, -5], Chromium: [2, 4, -3], Safari: [-4, 2, 6], Other: [0, 0, 0]
  };
  const OS_HUE = { Windows: 192, macOS: 18, Linux: 42, Android: 112, iOS: 332, Other: 265 };
  const OS_HUE_NAME = { Windows: 'lagoon blue', macOS: 'apricot', Linux: 'amber', Android: 'leaf green', iOS: 'rose', Other: 'violet' };
  const DAY_TEMPO = [.75, 1.2, 1.1, 1, 1, .9, .8];
  const CREATURES = {
    bee: { name: 'a bee', from: 'Chromium browsers', senses: 'Compound eyes and ultraviolet. The air is a lattice of facets, and flowers wear targets only you can see.' },
    snake: { name: 'a pit viper', from: 'Firefox', senses: 'Heat pits. Colour means warmth, and every body that passes glows and leaves a trail.' },
    bat: { name: 'a bat', from: 'Safari', senses: 'Echolocation. The cave is nearly blank until a call comes back; shapes exist while the echo passes.' },
    octopus: { name: 'an octopus', from: 'Edge', senses: 'Arms that think and skin that sees. Tentacles feel their way while spots of colour bloom and fade.' },
    tick: { name: 'a tick', from: 'every other browser', senses: 'The classic umwelt: only warmth, a whiff of butyric acid and the brush of fur.' }
  };
  const creatureFor = browser => ({ Chromium: 'bee', Firefox: 'snake', Safari: 'bat', Edge: 'octopus' })[browser] || 'tick';
  let borrowedCreature = null;
  let environment = null, approximateLocation = null, locationPending = false, locationRevision = 0;
  const locationButton = document.getElementById('use-location');
  const forgetButton = document.getElementById('forget-location');
  const locationNote = document.getElementById('location-note');
  function currentEnvironment() {
    if (environment) return environment;
    const ua = navigator.userAgent, platform = navigator.userAgentData?.platform || navigator.platform;
    const browser = /Edg(?:e|A|iOS)?\//.test(ua) ? 'Edge' : /Firefox|FxiOS/.test(ua) ? 'Firefox' :
      /Chrome|CriOS/.test(ua) ? 'Chromium' : /Safari/.test(ua) ? 'Safari' : 'Other';
    const os = /Android/.test(ua) ? 'Android' : /iPad|iPhone|iPod/.test(ua) ||
      /Mac/.test(platform) && navigator.maxTouchPoints > 1 ? 'iOS' :
      /Win/.test(platform) ? 'Windows' : /Mac/.test(platform) ? 'macOS' : /Linux/.test(platform) ? 'Linux' : 'Other';
    environment = { browser, os, zone: Intl.DateTimeFormat().resolvedOptions().timeZone };
    return environment;
  }
  // Umwelt: one generative world, perceived through the senses of whichever creature your browser makes you.
  // Every variable of the visitor moves something; nothing here is stored or sent.
  const sense = (() => {
    const canvas = document.getElementById('umwelt-field');
    const ctx = canvas.getContext('2d');
    const eye = document.getElementById('umwelt-eye');
    const lore = document.getElementById('umwelt-lore');
    const TAU = Math.PI * 2;
    const between = (min, max) => min + Math.random() * (max - min);
    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
    const pointer = { x: 0, y: 0, at: -1e9 };
    const MAX_PIXELS = 2.1e6;
    let items = null, itemsKey = '', comb = null, pulses = [], frame = null, last = 0, clock = 0, W = 0, H = 0, loreKey = '';

    const visible = () => document.documentElement.dataset.theme === 'umwelt' && !document.hidden &&
      document.body.dataset.showScenery !== 'false';

    function signals() {
      const env = currentEnvironment();
      const now = shownTime();
      const offset = -now.getTimezoneOffset() / 60;
      const latitude = approximateLocation ? Math.abs(approximateLocation.latitude) : 30;
      const display = navigator.maxTouchPoints > 0 ? 'touch' : innerWidth < 700 ? 'compact' : 'desktop';
      const awake = document.body.classList.contains('on');
      return {
        env, now, offset, latitude, display, awake,
        creature: borrowedCreature || creatureFor(env.browser),
        // Latitude turns the system's hue around the colour wheel.
        hue: OS_HUE[env.os] + (latitude - 30) * .8,
        flow: offset / 12 * Math.PI + (approximateLocation?.longitude || 0) / 180,
        size: display === 'touch' ? 1.25 : display === 'compact' ? 1.1 : 1,
        tempo: DAY_TEMPO[now.getDay()] * (awake ? 1 : .35),
        growth: 1 + Math.min(1, sessionMs / 12e5) * .5,
        area: clamp(innerWidth * innerHeight / 126e4, .35, 1.8),
        dark: document.body.style.getPropertyValue('--h-scheme') === 'dark'
      };
    }

    function seed(s) {
      const many = n => Math.ceil(n * 1.8 * 1.5);
      const points = (n, extra) => Array.from({ length: many(n) }, () => ({
        u: Math.random(), v: Math.random(), phase: between(0, TAU), rate: between(.6, 1.4), ...extra?.()
      }));
      if (s.creature === 'bee') return { flowers: points(7, () => ({ r: between(26, 62), petals: Math.floor(between(5, 9)) })) };
      if (s.creature === 'snake') {
        return {
          prey: points(9, () => ({ r: between(70, 170) })),
          snakes: Array.from({ length: 3 }, () => {
            const x = between(0, W), y = between(H * .15, H * .9), a = between(0, TAU);
            return { a, phase: between(0, TAU), body: Array.from({ length: 70 }, (_, i) =>
              [x - Math.cos(a) * i * 5, y - Math.sin(a) * i * 5 + Math.sin(i / 6) * 12]) };
          })
        };
      }
      if (s.creature === 'bat') return { dots: points(230), bats: points(2) };
      if (s.creature === 'octopus') {
        return {
          arms: Array.from({ length: 9 }, (_, i) => ({ u: (i + .5) / 9 + between(-.03, .03), length: between(.3, .62), phase: between(0, TAU) })),
          spots: points(60, () => ({ r: between(3, 13) }))
        };
      }
      return { scent: points(90), hairs: points(70) };
    }

    const paint = s => (shift, alpha, light = 0) =>
      `hsla(${(s.hue + shift + 360) % 360}, ${s.dark ? 95 : 70}%, ${clamp((s.dark ? 64 : 32) + light, 8, 90)}%, ${clamp(alpha * (s.dark ? 1.4 : 1.15) * (s.awake ? 1 : .65), 0, 1)})`;
    const circle = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); };
    function glow(x, y, r, inner, outer) {
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
      gradient.addColorStop(0, inner);
      gradient.addColorStop(1, outer);
      ctx.fillStyle = gradient;
      circle(x, y, r);
      ctx.fill();
    }
    // Thermal vision: white-hot cores cooling through red to the system's own hue.
    // Painted once and stamped, because large gradients are costly to redraw every frame.
    let heat = null, heatEdge = '';
    function heatSprite(edge) {
      if (edge === heatEdge) return heat;
      heatEdge = edge;
      heat = document.createElement('canvas');
      heat.width = heat.height = 256;
      const g = heat.getContext('2d');
      const gradient = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      gradient.addColorStop(0, 'hsl(52,100%,72%)');
      gradient.addColorStop(.22, 'hsla(24,100%,56%,.75)');
      gradient.addColorStop(.45, 'hsla(330,90%,50%,.4)');
      gradient.addColorStop(1, edge);
      g.fillStyle = gradient;
      g.fillRect(0, 0, 256, 256);
      return heat;
    }
    // How strongly the pointer holds attention: full while moving, gone after a few seconds.
    const attention = () => clamp(1 - (performance.now() - pointer.at - 1500) / 3000, 0, 1);

    const WORLDS = {
      bee(s, c, t, count) {
        // Cells grow with the screen so their number stays manageable.
        const r = 26 * s.size * clamp(Math.sqrt(W * H / 1.3e6), 1, 2.2), width = r * Math.sqrt(3), focus = attention();
        const key = `${W} ${H} ${r} ${c(0, .1)} ${ctx.canvas.width}`;
        if (comb?.key !== key) {
          const lines = new Path2D();
          comb = { key, layer: document.createElement('canvas'), cells: [] };
          for (let row = 0, y = 0; y < H + r; row++, y += r * 1.5) {
            for (let x = row % 2 ? width / 2 : 0; x < W + width; x += width) {
              const cell = new Path2D();
              for (let k = 0; k < 6; k++) {
                const a = Math.PI / 6 + k * Math.PI / 3;
                cell.lineTo(x + (r - 2) * Math.cos(a), y + (r - 2) * Math.sin(a));
              }
              cell.closePath();
              lines.addPath(cell);
              comb.cells.push({ x, y, path: cell });
            }
          }
          comb.layer.width = ctx.canvas.width;
          comb.layer.height = ctx.canvas.height;
          const g = comb.layer.getContext('2d');
          g.setTransform(ctx.getTransform());
          g.strokeStyle = c(0, .1);
          g.stroke(lines);
        }
        ctx.drawImage(comb.layer, 0, 0, W, H);
        ctx.lineWidth = 1;
        // Cells of similar brightness share one fill, which is far cheaper than filling each alone.
        const bands = Array.from({ length: 6 }, () => new Path2D());
        comb.cells.forEach(cell => {
          const wave = Math.sin((cell.x * Math.cos(s.flow) + cell.y * Math.sin(s.flow)) / 120 - t * 1.6);
          const near = focus && focus * clamp(1 - Math.hypot(cell.x - pointer.x, cell.y - pointer.y) / 190, 0, 1);
          if (near > .02) {
            ctx.strokeStyle = c(0, near * .35);
            ctx.stroke(cell.path);
            ctx.fillStyle = c(wave * 50 + near * 90, Math.max(0, wave) ** 3 * .13 + near * .25);
            ctx.fill(cell.path);
          } else if (wave > .45) bands[Math.min(5, Math.floor((wave - .45) / .55 * 6))].addPath(cell.path);
        });
        bands.forEach((band, i) => {
          const wave = .45 + (i + .5) * .55 / 6;
          ctx.fillStyle = c(wave * 50, wave ** 3 * .13);
          ctx.fill(band);
        });
        items.flowers.slice(0, count(7)).forEach(f => {
          const x = f.u * W + Math.cos(s.flow) * Math.sin(t * .12 * f.rate + f.phase) * 40;
          const y = f.v * H + Math.sin(t * .3 * f.rate + f.phase) * 14;
          const size = f.r * s.size * (1 + .06 * Math.sin(t * 2 + f.phase));
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(t * .1 * f.rate);
          ctx.fillStyle = c(75, .26, 6);
          for (let p = 0; p < f.petals; p++) {
            ctx.rotate(TAU / f.petals);
            ctx.beginPath();
            ctx.ellipse(size * .62, 0, size * .48, size * .2, 0, 0, TAU);
            ctx.fill();
          }
          // The ultraviolet nectar guide.
          [[.46, 190, .22], [.3, 0, .45], [.14, 190, .7]].forEach(([k, shift, alpha]) => {
            ctx.fillStyle = c(shift, alpha);
            circle(0, 0, size * k);
            ctx.fill();
          });
          ctx.restore();
        });
        // A waggle dance points at where the sun is on your clock.
        const hour = s.now.getHours() + s.now.getMinutes() / 60;
        const sun = (hour / 24) * TAU + Math.PI / 2;
        const home = [W * (W > 700 ? .83 : .76), H * .7], reach = 70 * s.size;
        const dance = k => {
          const q = (t * .55 - k * .07 + TAU * 9) % TAU;
          const along = Math.sin(q) * reach, across = Math.sin(2 * q) * reach * .35 + Math.sin(q * 14) * 3;
          return [home[0] + along * Math.cos(sun) - across * Math.sin(sun), home[1] + along * Math.sin(sun) + across * Math.cos(sun)];
        };
        ctx.fillStyle = c(40, .8, 8);
        for (let k = 1; k < 34; k++) {
          ctx.globalAlpha = 1 - k / 34;
          circle(...dance(k), 3 - k * .06);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        const [bx, by] = dance(0), [px, py] = dance(1);
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(Math.atan2(by - py, bx - px));
        ctx.scale(1.5 * s.size, 1.5 * s.size);
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        [-1, 1].forEach(side => {
          ctx.beginPath();
          ctx.ellipse(-1, side * (6 + Math.sin(t * 40) * 2), 4, 6, side * .5, 0, TAU);
          ctx.fill();
        });
        ctx.fillStyle = '#f6c343';
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 5.5, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#2a2116';
        ctx.fillRect(-4, -5, 2.5, 10);
        ctx.fillRect(1, -5.5, 2.5, 11);
        circle(8, 0, 3.2);
        ctx.fill();
        ctx.restore();
        pulses.forEach(p => {
          ctx.lineWidth = 2;
          for (let k = 0; k < 6; k++) {
            const a = k * Math.PI / 3 + p.age;
            ctx.strokeStyle = c(180, .7 * (1 - p.age / 2.5));
            circle(p.x + Math.cos(a) * p.age * 34, p.y + Math.sin(a) * p.age * 34, 9);
            ctx.stroke();
          }
        });
      },
      snake(s, c, t, count, dt) {
        items.prey.slice(0, count(9)).forEach((p, i) => {
          const x = ((p.u + Math.cos(s.flow) * t * .008 * p.rate) % 1 + 1) % 1 * (W + 200) - 100 + Math.sin(t * p.rate + p.phase) * 30;
          const y = p.v * H + Math.cos(t * .7 * p.rate + p.phase) * 28;
          const beat = 1 + .12 * Math.sin(t * 5 * p.rate + p.phase);
          const r = p.r * s.size * beat;
          ctx.globalAlpha = (i % 3 ? .75 : .5) * (s.awake ? 1 : .65) * (s.dark ? 1 : .7);
          ctx.drawImage(heatSprite(c(0, 0)), x - r, y - r, r * 2, r * 2);
        });
        ctx.globalAlpha = 1;
        const focus = attention();
        items.snakes.slice(0, Math.min(3, count(2))).forEach((snake, n) => {
          const [hx, hy] = snake.body[0];
          if (dt) {
            const goal = focus && n === 0 ? [pointer.x, pointer.y] :
              [W * (.5 + .46 * Math.sin(t * .09 + snake.phase)), H * (.5 + .42 * Math.cos(t * .13 + snake.phase * 2))];
            const want = Math.atan2(goal[1] - hy, goal[0] - hx);
            snake.a += Math.atan2(Math.sin(want - snake.a), Math.cos(want - snake.a)) * dt * 1.4;
            const heading = snake.a + Math.sin(t * 5 + snake.phase) * .8;
            snake.body.unshift([hx + Math.cos(heading) * dt * 70, hy + Math.sin(heading) * dt * 70]);
            // Keep a fixed body length however fast the frames arrive.
            let length = 0, end = 1;
            while (end < snake.body.length && length < 340) {
              length += Math.hypot(snake.body[end][0] - snake.body[end - 1][0], snake.body[end][1] - snake.body[end - 1][1]);
              end++;
            }
            snake.body.length = end;
          }
          snake.body.forEach(([x, y], i) => {
            const along = i / snake.body.length;
            ctx.fillStyle = `hsla(${(380 - along * 160) % 360},95%,${s.dark ? 58 : 40}%,${(.18 + (1 - along) * .4) * (s.awake ? 1 : .65)})`;
            circle(x, y, (3 + (1 - along) * 10) * s.size);
            ctx.fill();
          });
          const [x, y] = snake.body[0];
          if (Math.sin(t * 7 + n * 2) > .4) {
            ctx.strokeStyle = c(120, .8);
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            const tip = [x + Math.cos(snake.a) * 26, y + Math.sin(snake.a) * 26];
            ctx.moveTo(x, y);
            ctx.lineTo(...tip);
            [-.6, .6].forEach(fork => {
              ctx.moveTo(...tip);
              ctx.lineTo(tip[0] + Math.cos(snake.a + fork) * 7, tip[1] + Math.sin(snake.a + fork) * 7);
            });
            ctx.stroke();
          }
        });
        pulses.forEach(p => glow(p.x, p.y, 40 + p.age * 80, c(75, .7 * (1 - p.age / 2.5), 12), c(0, 0)));
      },
      bat(s, c, t, count) {
        const bats = items.bats.slice(0, 2).map((b, i) => [
          W * (.5 + .42 * Math.sin(t * .17 * b.rate + b.phase)),
          H * (.5 + .38 * Math.sin(t * .29 * b.rate + i * 2))
        ]);
        const reach = Math.hypot(W, H) * .6;
        const rings = bats.map(([x, y], i) => ({ x, y, r: (t * .34 + i * .5) % 1 * reach, strength: 1 - (t * .34 + i * .5) % 1 }));
        pulses.forEach(p => rings.push({ x: p.x, y: p.y, r: p.age * reach * .45, strength: 1 - p.age / 2.5 }));
        const focus = attention();
        if (focus) rings.push({ x: pointer.x, y: pointer.y, r: (t * 1.1) % 1 * 240, strength: focus * (1 - (t * 1.1) % 1) });
        ctx.lineWidth = 1.5;
        rings.forEach(ring => {
          for (let k = 0; k < 3; k++) {
            ctx.strokeStyle = c(k * 18, .55 * ring.strength / (k + 1));
            circle(ring.x, ring.y, ring.r - k * 16);
            ctx.stroke();
          }
        });
        items.dots.slice(0, count(230)).forEach(d => {
          // Stalactites above, stalagmites below, moths between.
          const cave = d.v < .36 ? Math.pow(d.v / .36, 2) * .3 : d.v > .64 ? 1 - Math.pow((1 - d.v) / .36, 2) * .3 : null;
          const x = d.u * W + (cave === null ? Math.sin(t * d.rate + d.phase) * 24 : 0);
          const y = cave === null ? d.v * H + Math.cos(t * 1.7 * d.rate + d.phase) * 16 : cave * H;
          let echo = 0;
          rings.forEach(ring => {
            const gap = ring.r - Math.hypot(x - ring.x, y - ring.y);
            if (gap > -10) echo = Math.max(echo, ring.strength * Math.exp(-Math.max(0, gap) / 110));
          });
          ctx.fillStyle = c(cave === null ? 140 : 0, .14 + echo * .85, echo * 18);
          circle(x, y, (1.8 + echo * 4) * s.size);
          ctx.fill();
          if (cave !== null && echo > .12) {
            ctx.strokeStyle = c(0, echo * .4);
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x, d.v < .5 ? 0 : H);
            ctx.stroke();
          }
        });
        bats.forEach(([x, y], i) => {
          const flap = Math.sin(t * 13 + i * 2) * 9;
          const k = 1.3 * s.size;
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(k, k);
          ctx.fillStyle = c(20, .8);
          ctx.beginPath();
          ctx.moveTo(0, -3);
          ctx.quadraticCurveTo(10, -10 - flap, 24, -flap);
          ctx.quadraticCurveTo(15, 0, 13, 5);
          ctx.quadraticCurveTo(9, 1, 3, 5);
          ctx.lineTo(0, 7);
          ctx.lineTo(-3, 5);
          ctx.quadraticCurveTo(-9, 1, -13, 5);
          ctx.quadraticCurveTo(-15, 0, -24, -flap);
          ctx.quadraticCurveTo(-10, -10 - flap, 0, -3);
          ctx.fill();
          ctx.restore();
        });
      },
      octopus(s, c, t, count) {
        const focus = attention();
        items.spots.slice(0, count(60)).forEach(spot => {
          const bloom = Math.max(0, Math.sin(t * .8 * spot.rate + spot.u * 9 + spot.v * 6 + s.flow));
          const r = spot.r * s.size * (.4 + bloom * 1.6);
          ctx.fillStyle = c(spot.phase * 16, .12 + bloom * .22);
          circle(spot.u * W, spot.v * H, r);
          ctx.fill();
        });
        items.arms.forEach((arm, n) => {
          let x = arm.u * W, y = H + 20;
          let a = -Math.PI / 2 + (arm.u - .5) * .9;
          const reach = H * arm.length * s.growth * (s.display === 'compact' ? .8 : 1);
          const joints = 44, step = reach / joints;
          for (let i = 0; i < joints; i++) {
            const k = i / joints;
            a += Math.sin(t * .9 + arm.phase - i * .2) * .085 + Math.cos(s.flow) * .006 + k * k * .12 * (n % 2 ? 1 : -1);
            if (focus) {
              const want = Math.atan2(pointer.y - y, pointer.x - x);
              a += Math.atan2(Math.sin(want - a), Math.cos(want - a)) * .09 * k * focus;
            }
            x += Math.cos(a) * step;
            y += Math.sin(a) * step;
            const r = (1 - k) * 17 * s.size + 2;
            ctx.fillStyle = c(n * 13 - 40 + k * 90, .2 + .16 * k);
            circle(x, y, r);
            ctx.fill();
            if (i % 3 === 0) {
              ctx.fillStyle = c(160, .45, 14);
              circle(x + Math.sin(a) * r * .55, y - Math.cos(a) * r * .55, r * .22);
              ctx.fill();
            }
          }
        });
        pulses.forEach(p => {
          for (let k = 0; k < 14; k++) {
            const a = k * 2.4, d = p.age * (24 + k * 6);
            glow(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 18 + p.age * 22, c(k * 9 - 60, .55 * (1 - p.age / 2.5)), c(0, 0));
          }
        });
      },
      tick(s, c, t, count) {
        const focus = attention();
        // Warmth: a host wanders past.
        const x = W * (.5 + .4 * Math.sin(t * .07 + s.flow)), y = H * (.62 + .08 * Math.sin(t * .4));
        // Heat stays orange on every system.
        const ember = alpha => `hsla(28,95%,${s.dark ? 60 : 45}%,${alpha * (s.awake ? 1 : .65)})`;
        glow(x, y, 250 * s.size * (1 + .05 * Math.sin(t * 7)), ember(.5), ember(0));
        // Scent: butyric acid drifting off it.
        items.scent.slice(0, count(90)).forEach((p, i) => {
          const age = (t * .09 * p.rate + p.u) % 1;
          const px = x + Math.cos(s.flow) * age * 340 + Math.sin(p.phase + t + i) * 60 * age + (p.v - .5) * 90;
          const py = y - age * H * .55 + Math.cos(p.phase + t * .7) * 30 * age;
          ctx.fillStyle = c(60, .6 * Math.sin(age * Math.PI));
          circle(px, py, (2 + age * 4) * s.size);
          ctx.fill();
        });
        // Touch: the fur below bends to whatever brushes it.
        ctx.lineCap = 'round';
        items.hairs.slice(0, count(70)).forEach(h => {
          const bx = h.u * W, length = (60 + h.v * 150) * s.growth;
          const brush = focus * clamp(1 - Math.abs(bx - pointer.x) / 160, 0, 1) * (pointer.y > H * .55 ? 1 : .3);
          const warm = clamp(1 - Math.abs(bx - x) / 260, 0, 1);
          const bend = Math.sin(t * h.rate + h.phase) * 18 + brush * (bx < pointer.x ? -90 : 90);
          ctx.strokeStyle = warm > .25 ? ember(.24 + warm * .4 + brush * .3) : c(0, .24 + brush * .3);
          ctx.lineWidth = 1.5 + h.v * 2;
          ctx.beginPath();
          ctx.moveTo(bx, H + 4);
          ctx.quadraticCurveTo(bx + bend * .2, H - length * .65, bx + bend, H - length);
          ctx.stroke();
        });
        pulses.forEach(p => {
          ctx.lineWidth = 2;
          ctx.strokeStyle = ember(.9 * (1 - p.age / 2.5));
          circle(p.x, p.y, p.age * 90);
          ctx.stroke();
        });
      }
    };

    function draw(s, dt, full = false) {
      const width = innerWidth, height = innerHeight;
      // The art is soft, so large screens are drawn smaller and scaled up to stay light.
      const dpr = full ? devicePixelRatio || 1 :
        Math.min(1.5, devicePixelRatio || 1, Math.sqrt(MAX_PIXELS / (width * height)));
      if (width !== W || height !== H || canvas.width !== Math.round(width * dpr)) {
        W = width; H = height;
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
      const key = `${s.creature} ${W} ${H}`;
      if (key !== itemsKey) { items = seed(s); itemsKey = key; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'butt';
      WORLDS[s.creature](s, paint(s), clock, n => Math.round(n * s.area * s.growth), dt);
    }

    function step(now) {
      frame = requestAnimationFrame(step);
      // Resting moves so slowly that half the frames are enough.
      if (now - last < (document.body.classList.contains('on') ? 40 : 80)) return;
      const elapsed = Math.min(.1, (now - last) / 1000);
      last = now;
      const s = signals();
      const dt = elapsed * s.tempo;
      clock += dt;
      pulses = pulses.filter(p => (p.age += elapsed) < 2.5);
      draw(s, dt);
    }

    function renderLore(s) {
      if (!lore.open) return;
      const creature = CREATURES[s.creature];
      const offset = `UTC${s.offset < 0 ? '−' : '+'}${Math.abs(s.offset)}`;
      const region = !approximateLocation ? 'not shared' : s.latitude < 25 ? 'near the equator' : s.latitude < 60 ? 'temperate' : 'polar';
      const rows = [
        ['Browser', s.env.browser, `gives you the senses of ${CREATURES[creatureFor(s.env.browser)].name}`],
        ['System', s.env.os, `tints the world ${OS_HUE_NAME[s.env.os]}`],
        ['Clock', s.now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), s.creature === 'bee' ? 'lights the sky and aims the waggle dance' : 'lights the sky'],
        ['Day', s.now.toLocaleDateString([], { weekday: 'long' }), `sets the pace at ${DAY_TEMPO[s.now.getDay()]}×`],
        ['Time zone', `${s.env.zone || 'unknown'} (${offset})`, 'steers the currents'],
        ['Place', region, 'shifts the colours'],
        ['Window', `${innerWidth} × ${innerHeight}`, 'decides how many things live here'],
        ['Display', s.display, 'sets how large they loom'],
        ['Attention', 'your pointer', 'stirs the creature’s senses; tap empty space to disturb it'],
        ['Wakefulness', s.awake ? 'awake' : 'resting', s.awake ? 'quickens and brightens the world' : 'slows it to a dream'],
        ['Time here', `${Math.floor(sessionMs / 60000)} min awake`, 'the world grows as you stay (up to 20 minutes)']
      ];
      const key = JSON.stringify([rows, s.creature]);
      if (key === loreKey) return;
      loreKey = key;
      document.getElementById('lore-creature').textContent =
        `${borrowedCreature ? 'You are borrowing the eyes of' : 'You see as'} ${creature.name}. ${creature.senses}`;
      document.getElementById('lore-signals').replaceChildren(...rows.flatMap(([label, value, effect]) => {
        const term = document.createElement('dt'), detail = document.createElement('dd');
        term.textContent = `${label}: ${value}`;
        detail.textContent = effect;
        return [term, detail];
      }));
      lore.querySelectorAll('[data-creature]').forEach(button => {
        button.setAttribute('aria-pressed', String((button.dataset.creature || null) === borrowedCreature));
      });
    }

    function sync() {
      const shown = visible();
      const animate = shown && document.body.dataset.motion === 'gentle';
      if (!animate) {
        cancelAnimationFrame(frame);
        frame = null;
        pulses = [];
      }
      if (!shown) return;
      const s = signals();
      renderLore(s);
      if (animate) {
        if (frame === null) { last = performance.now(); frame = requestAnimationFrame(step); }
        if (!itemsKey) draw(s, 0);
      } else {
        clock = 7;
        draw(s, 0);
      }
    }

    eye.addEventListener('click', () => {
      lore.showModal();
      loreKey = '';
      renderLore(signals());
      eye.setAttribute('aria-expanded', 'true');
    });
    document.getElementById('close-lore').addEventListener('click', () => lore.close());
    lore.addEventListener('close', () => {
      eye.setAttribute('aria-expanded', 'false');
      eye.focus();
    });
    lore.addEventListener('click', event => {
      const choice = event.target.closest?.('[data-creature]');
      if (choice) {
        borrowedCreature = choice.dataset.creature || null;
        sync();
      } else if (event.target === lore) {
        const bounds = lore.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) lore.close();
      }
    });
    addEventListener('pointermove', event => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.at = performance.now();
    }, { passive: true });
    addEventListener('resize', () => sync());
    document.addEventListener('click', event => {
      if (frame === null || event.button !== 0 || event.detail === 0 || !(event.target instanceof Element) ||
          event.target.closest(NOT_EMPTY_SPACE)) return;
      pulses.push({ x: event.clientX, y: event.clientY, age: 0 });
      if (pulses.length > 6) pulses.shift();
    });
    // A saved wallpaper is drawn once at the display's full density.
    const redraw = full => { if (visible()) draw(signals(), 0, full); };
    return { sync, redraw };
  })();
  function renderLocationControls() {
    locationButton.disabled = locationPending;
    locationButton.setAttribute('aria-busy', String(locationPending));
    forgetButton.hidden = !locationPending && !approximateLocation;
    forgetButton.textContent = locationPending ? 'Cancel location' : 'Forget location';
  }
  function forgetLocation(note = 'Location forgotten. Using time zone, not location.') {
    locationRevision++;
    locationPending = false;
    approximateLocation = null;
    locationNote.textContent = note;
    renderLocationControls();
    if (document.documentElement.dataset.theme === 'umwelt') paintTime();
  }
  // [hour, top, bottom, awake glow]
  // Day and night are sampled from screenshots of Messenger's "Our Places" theme.
  const HOURS = [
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
  ];
  const ALTO = [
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
  ];
  const UMWELT = [
    [0, '#070b18', '#10162b', '#1c2342'],
    [5, '#070b18', '#10162b', '#1c2342'],
    [5.5, '#726d63', '#726d63', '#726d63'],
    [6, '#cdbb9c', '#cdbb9c', '#cdbb9c'],
    [7, '#e0d4bc', '#e8dbc4', '#f2e7d2'],
    [9, '#c5d2c6', '#d8e0cf', '#e2e8d8'],
    [16, '#c5d2c6', '#d8e0cf', '#e2e8d8'],
    [18, '#aaa68e', '#aaa68e', '#aaa68e'],
    [18.5, '#7e8170', '#7e8170', '#7e8170'],
    [19, '#2a3050', '#2a3050', '#2a3050'],
    [20.5, '#070b18', '#10162b', '#1c2342'],
    [24, '#070b18', '#10162b', '#1c2342']
  ];
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const luminance = color => color.map(v => v / 255)
    .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
    .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
  const charcoal = '#26231d', ivory = '#fff8ee';
  const charcoalLight = luminance(rgb(charcoal)), ivoryLight = luminance(rgb(ivory));
  const smooth = t => {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  };
  function applySky(now) {
    const theme = document.documentElement.dataset.theme;
    const alto = theme === 'alto', umwelt = theme === 'umwelt';
    // Only these skies read --h-*, and writing them on body restyles every element of any theme.
    if (!alto && !umwelt && theme !== 'hours') return syncWildlife(now);
    const palette = alto ? ALTO : umwelt ? UMWELT : HOURS;
    const tint = umwelt ? BROWSER_TINT[currentEnvironment().browser] : [0, 0, 0];
    const h = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600 + now.getMilliseconds() / 36e5;
    const i = palette.findIndex((p, k) => h < palette[k + 1][0]);
    const a = palette[i], b = palette[i + 1], t = smooth((h - a[0]) / (b[0] - a[0]));
    const sky = ['bg1', 'bg2', 'glow'].map((name, k) => {
      const from = rgb(a[k + 1]), to = rgb(b[k + 1]);
      const color = from.map((v, c) => Math.max(0, Math.min(255, v + (to[c] - v) * t + tint[c])));
      document.body.style.setProperty(`--h-${name}`, `rgb(${color.join(',')})`);
      return color;
    });
    const colors = sky.map(luminance);
    if (alto) {
      // Dune depth recedes near twilight so the footer remains readable as the ink changes.
      const depth = smooth((Math.max((Math.min(...colors) + .05) / .05,
        1.05 / (Math.max(...colors) + .05)) - 4.5) / 6);
      ['far', 'mid', 'near'].forEach((name, k) => {
        const color = sky[1].map(v => v * (1 - [.05, .14, .28][k] * depth));
        document.body.style.setProperty(`--a-${name}`, `rgb(${color.join(',')})`);
        colors.push(luminance(color));
      });
    }
    // Bright hours need dark text: keep whichever contrasts better with the whole background.
    const blackContrast = (Math.min(...colors) + .05) / .05;
    const whiteContrast = 1.05 / (Math.max(...colors) + .05);
    const dark = blackContrast > whiteContrast;
    const softContrast = dark ? (Math.min(...colors) + .05) / (charcoalLight + .05) :
      (ivoryLight + .05) / (Math.max(...colors) + .05);
    const ink = softContrast >= 4.5 ? (dark ? charcoal : ivory) : (dark ? '#000' : '#fff');
    document.body.style.setProperty('--h-ink', ink);
    document.body.style.setProperty('--h-scheme', dark ? 'light' : 'dark');
    document.body.style.setProperty('--h-control', dark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.06)');
    // Fade the hills through neutral as the readable foreground changes.
    const shade = smooth(Math.abs(blackContrast - whiteContrast) / 4);
    document.body.style.setProperty('--h-shade', dark ? `rgba(255,255,255,${.3 * shade})` : `rgba(0,0,0,${.16 * shade})`);
    if (alto) {
      const sunlight = rgb('#fff0c4');
      const sun = sky[2].map((v, k) => v + (sunlight[k] - v) * (dark ? shade : 0));
      document.body.style.setProperty('--a-sun', `rgb(${sun.join(',')})`);
    }
    const starlight = h < 6 ? 1 - smooth(h - 5) : smooth(h - 19);
    document.body.style.setProperty('--h-stars', starlight);
    document.body.style.setProperty('--h-birds', smooth(h - 6) * (1 - smooth(h - 18)));
    // The sun (6:00 to 19:00), then the moon, arcs from left to right.
    const day = h >= 6 && h < 19;
    const travelled = day ? (h - 6) / 13 : ((h + 5) % 24) / 11;
    document.body.style.setProperty('--h-sun-x', `${8 + travelled * 84}%`);
    document.body.style.setProperty('--h-sun-y', `${44 - Math.sin(travelled * Math.PI) * 30}%`);
    syncWildlife(now);
  }
  // Easter egg: clicking a time-based sky's sun or moon previews one full day.
  const PREVIEW_MS = 48000;
  const skyBtn = document.getElementById('sky-preview');
  let preview = null;
  function shownTime() {
    if (!preview) return new Date();
    const progress = Math.min(1, (performance.now() - preview.began) / PREVIEW_MS);
    return new Date(preview.from + progress * 864e5);
  }
  function paintTime() {
    const n = shownTime();
    applySky(n);
    clockEl.textContent = n.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    dateEl.textContent = n.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  }
  function stepPreview() {
    if (performance.now() - preview.began >= PREVIEW_MS) return stopPreview();
    paintTime();
    preview.frame = requestAnimationFrame(stepPreview);
  }
  function stopPreview() {
    if (!preview) return;
    cancelAnimationFrame(preview.frame);
    preview = null;
    skyBtn.setAttribute('aria-pressed', 'false');
    paintTime();
  }
  skyBtn.addEventListener('click', () => {
    if (preview) return stopPreview();
    preview = { from: Date.now(), began: performance.now() };
    skyBtn.setAttribute('aria-pressed', 'true');
    stepPreview();
  });
  function update() {
    checkpoint();
    paintTime();
    const seconds = Math.floor(sessionMs / 1000);
    timerEl.textContent = `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;
    renderStats();
  }
  function scheduleUpdates() {
    clearInterval(timer);
    update();
    if (document.visibilityState === 'visible') timer = setInterval(update, 1000);
  }

  const MAKE_SCRIPT = line => [
    '& {',
    '  $ErrorActionPreference = \'Stop\'',
    '  if ($ExecutionContext.SessionState.LanguageMode -ne \'FullLanguage\') {',
    '    throw \'A little pause in the stillness: COM automation is blocked in this PowerShell language mode. Try Stillwake in a supported browser, or ask your administrator for an approved FullLanguage environment. No ripples sent.\'',
    '  }',
    '  $s = New-Object -ComObject WScript.Shell -ErrorAction Stop',
    '  while ($true) {',
    '    $s.SendKeys(\'{F15}\')',
    '    Write-Host "' + line + '"',
    '    Start-Sleep -Seconds 60',
    '  }',
    '}'
  ].join('\n');
  const COPY_TEXT = {
    pond: {
      script: MAKE_SCRIPT('*plink* a ripple crossed the pond at $(Get-Date -Format T), still awake'),
      ok: 'Plink. A ripple is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The pebble slipped. Copy it by hand:',
      label: 'A pebble: open settings', title: 'Open settings'
    },
    zen: {
      script: MAKE_SCRIPT('*ding* breathe in, breathe out. Still awake at $(Get-Date -Format T)'),
      ok: 'Ding. A calm breath is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The bowl fell silent. Copy it by hand:',
      label: 'A singing bowl: open settings', title: 'Open settings'
    },
    moon: {
      script: MAKE_SCRIPT('A star keeps watch in the warm moonlight at $(Get-Date -Format T), still awake'),
      ok: 'A little starlight is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The star slipped behind a cloud. Copy it by hand:',
      label: 'A star: open settings', title: 'Open settings'
    },
    hours: {
      script: MAKE_SCRIPT('The hours drift by. Still awake at $(Get-Date -Format T)'),
      ok: 'The sand has turned. A keep-alive script is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The sand got stuck. Copy it by hand:',
      label: 'An hourglass: open settings', title: 'Open settings'
    },
    alto: {
      script: MAKE_SCRIPT('The dunes drift on. Still awake beneath the desert sky at $(Get-Date -Format T)'),
      ok: 'A desert breeze is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The breeze slipped away. Copy it by hand:',
      label: 'A dune: open settings', title: 'Open settings'
    },
    sea: {
      script: MAKE_SCRIPT('The tide rolls gently. Still awake by the sea at $(Get-Date -Format T)'),
      ok: 'A sea breeze is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The tide slipped away. Copy it by hand:',
      label: 'A seashell: open settings', title: 'Open settings'
    },
    quixote: {
      script: MAKE_SCRIPT('The sails turn slowly. Still awake on the open plain at $(Get-Date -Format T)'),
      ok: 'A little wind is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The wind fell quiet. Copy it by hand:',
      label: 'A windmill: open settings', title: 'Open settings'
    },
    umwelt: {
      script: MAKE_SCRIPT('The world settles around you. Still awake at $(Get-Date -Format T)'),
      ok: 'A little stillness is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The world shifted. Copy it by hand:',
      label: 'A lens: open settings', title: 'Open settings'
    },
    makahiya: {
      script: MAKE_SCRIPT('The shy leaves open again. Still awake at $(Get-Date -Format T)'),
      ok: 'A shy little leaf is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The leaf folded away. Copy it by hand:',
      label: 'A makahiya flower: open settings', title: 'Open settings'
    }
  };
  const copyFor = () => COPY_TEXT[document.documentElement.dataset.theme] || COPY_TEXT.pond;
  const pebble = document.getElementById('pebble');
  const settings = document.getElementById('settings');
  locationButton.addEventListener('click', () => {
    if (!navigator.geolocation || typeof navigator.geolocation.getCurrentPosition !== 'function' || !window.isSecureContext) {
      locationNote.textContent = 'Location is unavailable here. Use HTTPS or localhost in a supported browser. Still using time zone, not location.';
      return;
    }
    const request = ++locationRevision;
    approximateLocation = null;
    locationPending = true;
    renderLocationControls();
    locationNote.textContent = 'Waiting for your browser. Only an approximate region will be used; you can cancel.';
    paintTime();
    navigator.geolocation.getCurrentPosition(position => {
      if (request !== locationRevision) return;
      const { latitude, longitude } = position.coords;
      locationPending = false;
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
        locationNote.textContent = 'The browser returned an unusable location. Still using time zone, not location.';
      } else {
        // Retain only coarse buckets in memory, never raw coordinates or storage.
        approximateLocation = { latitude: Math.round(latitude / 5) * 5, longitude: Math.round(longitude / 15) * 15 };
        locationNote.textContent = 'Using an approximate region for this tab only. It is not saved or sent by Stillwake.';
      }
      renderLocationControls();
      if (document.documentElement.dataset.theme === 'umwelt') paintTime();
    }, error => {
      if (request !== locationRevision) return;
      locationPending = false;
      locationNote.textContent = `Location unavailable: ${error.message || 'the browser could not determine a position'}. Still using time zone, not location.`;
      renderLocationControls();
    }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 });
  });
  forgetButton.addEventListener('click', () => {
    forgetLocation(locationPending ?
      'Location request canceled. Dismiss any browser permission prompt still open. Using time zone, not location.' : undefined);
    locationButton.focus();
  });
  const copyScript = document.getElementById('copy-script');
  const toast = document.getElementById('toast');
  const manualCopy = document.getElementById('manual-copy');
  const scriptText = document.getElementById('script-text');
  let toastTimer = null;
  function setSettingsOpen(open) {
    if (open) {
      document.getElementById('settings-notice').textContent = notice.textContent;
      settings.showModal();
    } else settings.close();
    pebble.setAttribute('aria-expanded', String(open));
  }
  pebble.addEventListener('click', () => {
    setSettingsOpen(!settings.open);
    pebble.classList.remove('plink');
    requestAnimationFrame(() => pebble.classList.add('plink'));
  });
  document.getElementById('close-settings').addEventListener('click', () => setSettingsOpen(false));
  settings.addEventListener('close', () => {
    pebble.setAttribute('aria-expanded', 'false');
    pebble.focus();
  });
  settings.addEventListener('click', event => {
    if (event.target === settings) {
      const bounds = settings.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) setSettingsOpen(false);
    }
  });
  function wallpaperSnapshot() {
    const excluded = 'header, footer, #toggle, #status, #timer, #notice, #sky-preview, #save-wallpaper, #umwelt-eye, noscript, script, animate, animateTransform';
    const localStyle = value => value.replace(/url\(["']?[^)"']*#([^)"']+)["']?\)/g, 'url(#$1)');
    // The makahiya field has thousands of elements: copying only what its CSS sets keeps the export quick.
    const leafProperties = ('display position top right bottom left width height margin-top margin-left box-sizing ' +
      'overflow-x overflow-y transform transform-origin opacity background-color background-image border-radius ' +
      'fill stroke stroke-width stroke-linecap').split(' ');
    function readStyle(source, pseudo) {
      source.getBoundingClientRect();
      const style = getComputedStyle(source, pseudo);
      const names = source.closest('.mk-field') ? leafProperties : Array.from(style);
      return {
        content: style.content,
        properties: names.map(property => [property, localStyle(style.getPropertyValue(property))])
      };
    }
    function freezeStyle(target, style) {
      for (const [property, value] of style.properties) {
        target.style.setProperty(property, value);
      }
      target.style.animation = 'none';
      target.style.transition = 'none';
    }
    const styles = new Map();
    // Computed styles are live: capture the whole scene before cloning or writing styles.
    function captureScene(source) {
      const html = source.namespaceURI === 'http://www.w3.org/1999/xhtml' && !source.closest('.mk-field *');
      styles.set(source, {
        self: readStyle(source),
        before: html ? readStyle(source, '::before') : null,
        after: html ? readStyle(source, '::after') : null
      });
      if (!source.matches(excluded)) {
        for (const child of source.children) {
          if (!child.matches('script, noscript, animate, animateTransform')) captureScene(child);
        }
      }
    }
    function copyScene(source) {
      // Cloning a canvas drops its pixels, so carry them across as an image.
      const painted = source.localName === 'canvas' && source.width > 0;
      const clone = painted ? document.createElement('img') : source.cloneNode(false);
      if (painted) clone.src = source.toDataURL();
      const style = styles.get(source);
      freezeStyle(clone, style.self);
      // Keep the occupied layout, but never serialize interface text or controls.
      if (source.matches(excluded)) {
        clone.style.visibility = 'hidden';
        return clone;
      }
      function addPseudo(pseudo) {
        if (!pseudo || pseudo.content === 'none' || pseudo.content === 'normal') return;
        const layer = document.createElement('div');
        freezeStyle(layer, pseudo);
        clone.append(layer);
      }
      addPseudo(style.before);
      for (const child of source.children) {
        if (!child.matches('script, noscript, animate, animateTransform')) clone.append(copyScene(child));
      }
      addPseudo(style.after);
      return clone;
    }
    const width = innerWidth, height = innerHeight;
    captureScene(document.body);
    const scene = copyScene(document.body);
    scene.style.width = `${width}px`;
    scene.style.height = `${height}px`;
    scene.style.minHeight = '0';
    scene.style.overflow = 'hidden';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    const content = document.createElementNS(svg.namespaceURI, 'foreignObject');
    content.setAttribute('width', '100%');
    content.setAttribute('height', '100%');
    content.append(scene);
    svg.append(content);
    return { width, height, svg: new XMLSerializer().serializeToString(svg) };
  }
  const wallpaperButton = document.getElementById('save-wallpaper');
  wallpaperButton.addEventListener('keydown', event => {
    if (event.key === 'Escape') wallpaperButton.classList.add('tooltip-dismissed');
  });
  ['pointerenter', 'focus'].forEach(type => wallpaperButton.addEventListener(type, () => {
    wallpaperButton.classList.remove('tooltip-dismissed');
  }));
  const wallpaperStatus = document.getElementById('wallpaper-status');
  let wallpaperStatusTimer = null;
  wallpaperButton.addEventListener('click', async () => {
    clearTimeout(wallpaperStatusTimer);
    wallpaperButton.disabled = true;
    wallpaperButton.setAttribute('aria-busy', 'true');
    wallpaperStatus.textContent = 'Preparing your wallpaper...';
    try {
      await new Promise(resolve => requestAnimationFrame(resolve));
      sense.redraw(true);
      let snapshot;
      try {
        snapshot = wallpaperSnapshot();
      } finally {
        sense.redraw(false);
      }
      const theme = document.documentElement.dataset.theme;
      const image = new Image();
      image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(snapshot.svg)}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      const scale = devicePixelRatio;
      canvas.width = Math.round(snapshot.width * scale);
      canvas.height = Math.round(snapshot.height * scale);
      const context = canvas.getContext('2d');
      if (!context) throw new Error('This browser cannot create a wallpaper image.');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const png = await new Promise((resolve, reject) => {
        canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG encoding failed.')), 'image/png');
      });
      const url = URL.createObjectURL(png);
      const link = document.createElement('a');
      link.href = url;
      link.download = `stillwake-${theme}-${canvas.width}x${canvas.height}.png`;
      document.body.append(link);
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      try {
        link.click();
      } finally {
        link.remove();
      }
      wallpaperStatus.textContent = 'Wallpaper download started.';
      wallpaperStatusTimer = setTimeout(() => { wallpaperStatus.textContent = ''; }, 8000);
    } catch (error) {
      wallpaperStatus.textContent = `Could not save the wallpaper. ${message(error)}`;
    } finally {
      wallpaperButton.disabled = false;
      wallpaperButton.setAttribute('aria-busy', 'false');
    }
  });
  copyScript.addEventListener('click', async () => {
    const c = copyFor();
    copyScript.disabled = true;
    copyScript.setAttribute('aria-busy', 'true');
    clearTimeout(toastTimer);
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard access is unavailable.');
      await navigator.clipboard.writeText(c.script);
      manualCopy.hidden = true;
      toast.textContent = c.ok;
      toastTimer = setTimeout(() => { toast.textContent = ''; }, 8000);
    } catch (error) {
      toast.textContent = `${c.fail} Your browser blocked automatic copying. ${message(error)}`;
      manualCopy.hidden = false;
      manualCopy.open = true;
      scriptText.value = c.script;
      if (settings.open) {
        scriptText.focus();
        scriptText.select();
      }
    } finally {
      copyScript.disabled = false;
      copyScript.setAttribute('aria-busy', 'false');
    }
  });

  const rippleLayer = document.getElementById('touch-ripples');
  const touchRipples = new Map();
  let touchKoi = null;
  let touchKoiTimer = null;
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
    wildlife.querySelectorAll('.koi').forEach(koi => {
      koi.getAnimations().forEach(animation => animation.cancel());
      koi.remove();
    });
    const koi = makeKoi(random(32, 44));
    const direction = x < innerWidth / 2 ? 1 : -1;
    const angle = direction === 1 ? 0 : Math.PI;
    koi.style.transform = `translate(${x}px, ${y}px) rotate(${angle}rad)`;
    rippleLayer.append(koi);
    touchKoi = koi;
    if (document.body.dataset.motion === 'gentle') {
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
    touchKoiTimer = setTimeout(removeTouchKoi, document.body.dataset.motion === 'gentle' ? 7000 : 650);
  }
  function removeTouchRipple(ripple) {
    clearTimeout(touchRipples.get(ripple));
    touchRipples.delete(ripple);
    ripple.remove();
  }
  function clearTouchRipples() {
    touchRipples.forEach((timeout, ripple) => removeTouchRipple(ripple));
    removeTouchKoi();
  }
  const NOT_EMPTY_SPACE = 'button, a, input, textarea, select, label, summary, details, dialog, form, [role="button"], [role="link"], [contenteditable], #manual-copy, .controls';
  document.addEventListener('click', event => {
    if (document.documentElement.dataset.theme !== 'pond' || document.hidden || document.body.dataset.showScenery === 'false' ||
        event.button !== 0 || event.detail === 0 || !(event.target instanceof Element) ||
        event.target.closest(NOT_EMPTY_SPACE)) return;
    if (touchRipples.size >= 8) removeTouchRipple(touchRipples.keys().next().value);
    const ripple = document.createElement('span');
    ripple.className = 'touch-ripple';
    ripple.style.left = `${event.clientX}px`;
    ripple.style.top = `${event.clientY}px`;
    rippleLayer.append(ripple);
    touchRipples.set(ripple, setTimeout(() => removeTouchRipple(ripple), document.body.dataset.motion === 'gentle' ? 1800 : 650));
    addTouchKoi(event.clientX, event.clientY);
  });

  const themeBtns = document.querySelectorAll('.themes button');
  function setTheme(t) {
    if (t !== 'umwelt') {
      environment = null;
      if (locationPending) forgetLocation('Location request canceled on theme change. Using time zone, not location.');
    }
    clearTouchRipples();
    stopPreview();
    document.documentElement.dataset.theme = t;
    paintTime();
    themeBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.theme === t)));
    const c = copyFor();
    pebble.setAttribute('aria-label', c.label); pebble.title = c.title;
    if (!manualCopy.hidden) scriptText.value = c.script;
    syncWildlife();
  }
  themeBtns.forEach(b => b.addEventListener('click', () => {
    setTheme(b.dataset.theme);
    saveSetting('nosleep-theme', b.dataset.theme);
  }));
  const saved = readSetting('nosleep-theme');
  setTheme(['pond', 'zen', 'moon', 'hours', 'alto', 'sea', 'quixote', 'umwelt', 'makahiya'].includes(saved) ? saved : 'pond');

  (() => {
    const rand = (min, max) => min + Math.random() * (max - min);
    // Wide, gentle swells in the 1440 x 420 space of .quixote-fields, varied slightly on each load.
    const vary = points => points.map(([x, y]) => [x, y + rand(-7, 7)]);
    // Wider screens continue the swells at the same size instead of stretching them.
    function hill(start, valley, crest) {
      const base = vary(start), more = base.slice(0, -1);
      for (let i = 0; more[more.length - 1][0] < 1440 * 6; i++) {
        more.push([more[more.length - 1][0] + rand(480, 660), rand(...(i % 2 ? crest : valley))]);
      }
      return width => {
        if (width <= 1440) return base;
        return more.slice(0, more.findIndex(point => point[0] >= width) + 1 || more.length);
      };
    }
    const farHill = hill([[0, 104], [200, 95], [520, 116], [1180, 66], [1440, 83]], [108, 118], [62, 76]);
    const midHill = hill([[0, 213], [190, 203], [500, 232], [1180, 170], [1440, 193]], [222, 236], [166, 180]);
    // Control points at thirds make x linear and y a smoothstep, so heights are exact.
    const pathFor = points => points.slice(1).reduce((d, [x, y], i) => {
      const [px, py] = points[i];
      const third = (x - px) / 3;
      return `${d}C${px + third} ${py} ${x - third} ${y} ${x} ${y}`;
    }, `M0 ${points[0][1]}`) + `V420H0Z`;
    function heightAt(points, x) {
      const i = Math.max(1, points.findIndex(point => point[0] >= x));
      const [px, py] = points[i - 1], [nx, ny] = points[i];
      const t = Math.min(1, Math.max(0, (x - px) / (nx - px)));
      return py + (ny - py) * t * t * (3 - 2 * t);
    }
    const scene = document.getElementById('quixote-scene');
    const front = scene.querySelector('.mill-front');
    const others = ['middle', 'back'].map(name => scene.querySelector(`.mill-${name}`));
    others.forEach(mill => mill.remove());
    const cycle = scene.appendChild(document.createElement('style'));
    let mills = [], fogs = [];
    // Windmills emerge from fog one at a time over two minutes, then fade back to one.
    function buildMills(count) {
      [...mills.slice(1), ...fogs].forEach(element => element.remove());
      mills = [front];
      fogs = [];
      let keyframes = '';
      for (let i = 1; i < count; i++) {
        const mill = scene.appendChild(others[(i - 1) % 2].cloneNode(true));
        const fog = scene.appendChild(document.createElement('div'));
        fog.className = 'mill-fog';
        const at = 100 * i / (count + .5);
        keyframes += `@keyframes mill-in-${i} {
          0%, ${at}% { opacity: 0; }
          ${at + 3}% { opacity: .35; }
          ${at + 9}%, 92% { opacity: 1; }
          99%, 100% { opacity: 0; }
        }
        @keyframes mill-fog-${i} {
          0%, ${at - 4}% { opacity: 0; transform: translateX(calc(var(--drift, 0px) * -1)); }
          ${at + 1}% { opacity: 1; }
          ${at + 5}% { opacity: .75; }
          ${at + 11}% { opacity: 0; transform: translateX(var(--drift, 0px)); }
          ${at + 12}%, 90% { opacity: 0; transform: translateX(calc(var(--drift, 0px) * -1)); }
          95% { opacity: .8; }
          100% { opacity: 0; transform: translateX(var(--drift, 0px)); }
        }`;
        mill.style.animation = `mill-in-${i} 120s infinite`;
        fog.style.animation = `mill-fog-${i} 120s infinite`;
        mill.querySelector('.mill-sails').style.animationDelay = `${-7 * i}s`;
        mills.push(mill);
        fogs.push(fog);
      }
      cycle.textContent = keyframes;
    }
    const toggle = document.getElementById('toggle');
    function layout() {
      if (document.documentElement.dataset.theme !== 'quixote') return;
      const width = 1440 * Math.max(1, innerWidth / 1280);
      const far = farHill(width);
      // Keep every ridge that passes behind the circle below it.
      const circle = toggle.getBoundingClientRect();
      let rise = 0;
      for (let at = circle.left - 16; at <= circle.right + 16; at += 8) {
        rise = Math.max(rise, (420 - heightAt(far, at / innerWidth * width)) / 420);
      }
      // Lower hills on portrait screens keep them gentle and the windmills clear of the caption.
      const usual = innerHeight * (innerWidth / innerHeight <= .75 ? .4 : .55);
      const room = (innerHeight - circle.bottom - scrollY - 24) / rise;
      scene.style.setProperty('--q-height', `${Math.max(innerHeight * .15, Math.min(usual, room))}px`);
      const paint = (selector, name, value) => scene.querySelectorAll(selector).forEach(element => element.setAttribute(name, value));
      paint('.quixote-fields', 'viewBox', `0 0 ${width} 420`);
      paint('.hill-far', 'd', pathFor(far));
      paint('.hill-mid', 'd', pathFor(midHill(width)));
      paint('.hill-lines', 'transform', `scale(${width / 1440} 1)`);

      const count = Math.min(8, Math.max(3, Math.round(innerWidth / 420)));
      if (count !== mills.length) buildMills(count);
      // Spread across the left side: the first at the edge, the second at the far end, the rest between.
      const span = count === 3 ? .195 : .3;
      mills.forEach((mill, i) => {
        const slot = i === 0 ? 0 : i === 1 ? count - 1 : i - 1;
        const share = .09 + slot * span / (count - 1);
        const x = share * width;
        // Sink to the lower edge of the tower base so neither corner floats.
        const half = parseFloat(getComputedStyle(mill).width) * 26 / 160 / innerWidth * width;
        // The first mill stands a little down the slope, closer to the viewer.
        const y = Math.max(...[x - half, x, x + half].map(at => heightAt(far, at))) + (i ? 0 : 28);
        mill.style.setProperty('--x', `${share * 100}%`);
        mill.style.setProperty('--ridge', (420 - y) / 420);
        const fog = fogs[i - 1];
        if (!fog) return;
        ['--x', '--ridge'].forEach(name => fog.style.setProperty(name, mill.style.getPropertyValue(name)));
        fog.style.setProperty('--w', getComputedStyle(mill).width);
      });
    }
    addEventListener('resize', layout);
    // The circle also moves when fonts load or the clock and other details are hidden.
    const resized = new ResizeObserver(layout);
    document.querySelectorAll('header, main, footer').forEach(element => resized.observe(element));
    const changed = new MutationObserver(layout);
    changed.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    // Not every body attribute: the sky colours rewrite its style every second.
    changed.observe(document.body, { attributeFilter: ['help', 'timer', 'stats', 'date', 'scenery'].map(name => `data-show-${name}`) });
    layout();
  })();

  // Makahiya: Mimosa pudica seen from above. Touched leaves fold, then slowly open again.
  (() => {
    const field = document.querySelector('.mk-field');
    let leaves = [], flowers = [], builtFor = '', scale = 1, resizeTimer = null;
    const active = () => document.documentElement.dataset.theme === 'makahiya' && document.body.dataset.showScenery !== 'false';

    // A fixed seed keeps the same garden when the window is resized.
    function random(seed) {
      return () => {
        seed = seed + 0x6D2B79F5 | 0;
        let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }

    function puff(rand) {
      let fine = '', tips = '';
      for (let i = 0; i < 130; i++) {
        const angle = rand() * Math.PI * 2, reach = 20 + rand() * 14;
        const x = (Math.cos(angle) * reach).toFixed(1), y = (Math.sin(angle) * reach).toFixed(1);
        fine += `M0 0L${x} ${y}`;
        tips += `M${x} ${y}h.1`;
      }
      return `<svg viewBox="-48 -48 96 96"><circle r="15" fill="#b9558f"/>
        <path d="${fine}" fill="none" stroke="#e88fc4" stroke-width=".9" opacity=".85"/>
        <path d="${tips}" fill="none" stroke="#ffe3f1" stroke-width="2.6" stroke-linecap="round"/></svg>`;
    }

    function node(className, style, parent) {
      const element = document.createElement('div');
      element.className = className;
      element.style.cssText = style;
      parent.append(element);
      return element;
    }
    const fixed = value => value.toFixed(1);
    // Where a point sits in the breeze, so that gusts cross the garden as a wave.
    const gust = (x, y, rand) => `animation-delay:${fixed(-((x + y * .45) / 620 % 1) * 11 - rand())}s`;

    // Paired leaflets along a gently curved midrib. Each closes a moment after its neighbour.
    function leaflets(length, size, bend, rand) {
      let html = `<svg class="mk-rib"><path d="M0 0Q${fixed(length / 2)} 0 ${fixed(length)} ${fixed(length * bend)}" fill="none" stroke="#9aa45c" stroke-width="2"/></svg>`;
      const pairs = 10 + Math.floor(rand() * 4), shoulder = .3 + rand() * .2;
      for (let i = 0; i < pairs; i++) {
        const along = (i + .4) / pairs;
        // Full at the shoulder, then shorter, narrower and swept forward until the pinna ends in a point.
        const tip = Math.max(0, (along - shoulder) / (1 - shoulder));
        const taper = along < shoulder ? .82 + .18 * along / shoulder : 1 - .68 * Math.pow(tip, 1.5);
        const tall = (7.5 + rand() * 2.5) * size * 10 / (pairs + 1) * (.45 + .55 * taper);
        for (const side of ['up', 'down']) {
          const long = size * 25 * taper * (.92 + rand() * .16);
          const turn = Math.atan(2 * bend * along) * 180 / Math.PI + (rand() - .5) * 8;
          html += `<b class="mk-lf ${side}" style="left:${fixed(length * along)}px;top:${fixed(length * bend * along * along - tall / 2)}px;` +
            `width:${fixed(long)}px;height:${fixed(tall)}px;--r:${fixed(turn)}deg;--k:${(1 - .6 * tip * tip).toFixed(2)};--d:${i * 55}ms;--e:${(pairs - 1 - i) * 55}ms"></b>`;
        }
      }
      return html;
    }

    // A leaf is a stalk carrying two or four pinnae. No two are grown to the same measure.
    function growLeaf(x, y, angle, rand) {
      const age = rand(), size = age < .2 ? .68 + age : .86 + rand() * .3;
      const tone = age < .2 ? 'young' : age > .8 ? 'old' : age > .65 ? 'rosy' : 'green';
      const s = scale * size, petiole = (26 + rand() * 30) * s;
      const sprig = node('mk-sprig', `left:${x}px;top:${y}px;${gust(x, y, rand)}`, field);
      const element = node(`mk-leaf ${tone}`, `--a:${angle}rad;--droop:${rand() < .5 ? -.4 : .4}rad;--p:${petiole}px;--o:${fixed(56 + rand() * 18)}deg`, sprig);
      element.innerHTML = '<i class="mk-stem"></i>';
      const jx = x + Math.cos(angle) * petiole, jy = y + Math.sin(angle) * petiole;
      const spread = .8 + rand() * .35;
      const fans = rand() < .3 ? [-.45, .45] : [-1, -.36, .36, 1];
      const pinnae = fans.map(fan => {
        const turn = fan * spread + (rand() - .5) * .3, bend = (rand() - .5) * .36;
        const length = (fans.length === 2 ? 122 : 108) * s * (.82 + rand() * .3);
        const pinna = node('mk-pinna', `--b:${turn}rad;--l:${length}px`, element);
        pinna.innerHTML = leaflets(length, s, bend, rand);
        const heading = angle + turn + Math.atan(bend);
        return { element: pinna, x: jx, y: jy, dx: Math.cos(heading) * length, dy: Math.sin(heading) * length, timer: null };
      });
      leaves.push({ element, pinnae, x: jx + Math.cos(angle) * 55 * s, y: jy + Math.sin(angle) * 55 * s, timer: null });
    }

    // A flower and its stalk turn together about the joint, so they never come apart.
    function growFlower(x, y, fx, fy, rand) {
      const element = node('mk-flower', `left:${x}px;top:${y}px;${gust(x, y, rand)}`, field);
      const dx = fx - x, dy = fy - y, arc = (rand() - .5) * .6;
      const path = `M0 0Q${fixed(dx / 2 - dy * arc)} ${fixed(dy / 2 + dx * arc)} ${fixed(dx)} ${fixed(dy)}`;
      element.innerHTML = `<svg class="mk-stalk"><path d="${path}" stroke-width="${fixed(3 * scale)}"/>
        <circle cx="${fixed(dx)}" cy="${fixed(dy)}" r="${fixed(5 * scale)}"/></svg>`;
      node('mk-puff', `left:${dx}px;top:${dy}px`, element).innerHTML = puff(rand);
      flowers.push({ element, x: fx, y: fy, timer: null });
    }

    // A few long runners cross the soil. Every leaf and flower springs from one of them.
    function growStems(width, height, rand) {
      const rows = Math.max(3, Math.round(height / (275 * scale))), joints = [];
      let stems = '', thorns = '', roots = '', soil = '';
      for (let row = 0; row < rows; row++) {
        const base = height * (row + .5) / rows, slope = (row % 2 ? -1 : 1) * height * (.08 + rand() * .14);
        const wave = (110 + rand() * 80) * scale, swing = (28 + rand() * 30) * scale, phase = rand() * 6;
        const at = x => base + slope * (x / width - .5) + swing * Math.sin(x / wave + phase) + swing * .4 * Math.sin(x / wave * 2.3 + phase * 2);
        let path = `M-20 ${fixed(at(-20))}`;
        for (let x = 4; x < width + 40; x += 24) path += `L${x} ${fixed(at(x))}`;
        stems += `<path d="${path}" stroke="#76503f" stroke-width="${fixed(4.5 * scale)}"/>` +
          `<path d="${path}" stroke="#a87d5e" stroke-width="${fixed(1.2 * scale)}" opacity=".7"/>`;
        for (let x = 40 + rand() * 80, side = row % 2 ? 1 : -1; x < width; x += (105 + rand() * 50) * scale, side = -side) {
          const from = { x, y: at(x) };
          const bx = x + (20 + rand() * 45) * scale, by = at(bx) + side * (18 + rand() * 45) * scale;
          stems += `<path d="M${fixed(x)} ${fixed(from.y)}Q${fixed((x + bx) / 2 + 8 * scale)} ${fixed(at((x + bx) / 2))} ${fixed(bx)} ${fixed(by)}" stroke="#76503f" stroke-width="${fixed(2.6 * scale)}"/>`;
          thorns += `M${fixed(x - 30 * scale)} ${fixed(at(x - 30 * scale))}l${fixed(-4 * scale)} ${fixed(-side * 7 * scale)}`;
          joints.push({ x: bx, y: by, from, side, angle: side * Math.PI / 2 + (rand() - .5) * 2 });
        }
        const rx = width * (row % 2 ? .93 : .07), ry = at(rx);
        for (let i = 0; i < 5; i++) {
          const angle = i * 1.26 + rand() * .6, long = (16 + rand() * 26) * scale;
          roots += `M${fixed(rx)} ${fixed(ry)}q${fixed(Math.cos(angle + .5) * long / 2)} ${fixed(Math.sin(angle + .5) * long / 2)} ${fixed(Math.cos(angle) * long)} ${fixed(Math.sin(angle) * long)}`;
        }
        soil += `<circle cx="${fixed(rx)}" cy="${fixed(ry)}" r="${fixed(6 * scale)}" fill="#76503f"/>`;
      }
      for (let i = 0; i < width * height / 5000; i++) {
        soil += `<ellipse cx="${fixed(rand() * width)}" cy="${fixed(rand() * height)}" rx="${fixed(1 + rand() * 4)}" ry="${fixed(1 + rand() * 2)}" fill="#8d7257" opacity="${(.12 + rand() * .3).toFixed(2)}"/>`;
      }
      field.insertAdjacentHTML('beforeend', `<svg class="mk-stems" width="${width}" height="${height}">${soil}
        <g fill="none" stroke-linecap="round"><path d="${roots}" stroke="#76503f" stroke-width="${fixed(1.8 * scale)}"/>${stems}
        <path d="${thorns}" stroke="#b7906d" stroke-width="${fixed(1.5 * scale)}"/></g></svg>`);
      return joints;
    }

    function build() {
      if (!active()) return;
      const width = innerWidth, height = innerHeight;
      if (`${width} ${height}` === builtFor) return;
      builtFor = `${width} ${height}`;
      [...leaves, ...leaves.flatMap(leaf => leaf.pinnae), ...flowers].forEach(part => clearTimeout(part.timer));
      leaves = [];
      flowers = [];
      // Plants grow with the screen, so their number stays manageable.
      scale = Math.min(1.7, Math.max(.6, Math.sqrt(width * height) / 1140));
      field.style.setProperty('--s', scale);
      field.textContent = '';
      const rand = random(11);
      const joints = growStems(width, height, rand);
      joints.forEach(joint => growLeaf(joint.x, joint.y, joint.angle, rand));
      // Flowers come last so that they stand above the leaves.
      joints.forEach(({ from, side }) => {
        const angle = -side * Math.PI / 2 + (rand() - .5) * 1.8, reach = (80 + rand() * 45) * scale;
        const fx = from.x + Math.cos(angle) * reach, fy = from.y + Math.sin(angle) * reach;
        // Blooms keep clear of each other, the circle and the footer links.
        if (fx < 30 || fx > width - 30 || fy < 30 || fy > height - 30 ||
            Math.abs(fx - width / 2) < 340 && fy > height - 160 ||
            flowers.some(other => Math.hypot(fx - other.x, fy - other.y) < 230 * scale) ||
            Math.hypot((fx - width / 2) / Math.min(290, width * .34), (fy - height * .46) / 270) < 1) return;
        growFlower(from.x, from.y, fx, fy, rand);
      });
    }

    // Distance from a point to a feather, and how far along it the point falls.
    function reach(pinna, x, y) {
      const along = Math.min(1, Math.max(0, ((x - pinna.x) * pinna.dx + (y - pinna.y) * pinna.dy) / (pinna.dx ** 2 + pinna.dy ** 2)));
      return { along, distance: Math.hypot(x - pinna.x - pinna.dx * along, y - pinna.y - pinna.dy * along) };
    }
    function fold(pinna, along, delay = 0) {
      clearTimeout(pinna.timer);
      pinna.timer = setTimeout(() => {
        if (!pinna.element.classList.contains('mk-shut')) pinna.element.classList.toggle('from-tip', along > .5);
        pinna.element.classList.add('mk-shut');
        pinna.timer = setTimeout(() => pinna.element.classList.remove('mk-shut'), 6000 + Math.random() * 3000);
      }, delay);
    }
    const emptySpace = event => active() && event.target instanceof Element && !event.target.closest(NOT_EMPTY_SPACE);
    function brush(event) {
      if (!emptySpace(event)) return;
      const margin = 20 * scale;
      leaves.forEach(leaf => leaf.pinnae.forEach(pinna => {
        const hit = reach(pinna, event.clientX, event.clientY);
        if (hit.distance < margin) fold(pinna, hit.along);
      }));
    }
    document.addEventListener('pointermove', brush, { passive: true });

    // The filaments lift off on a breeze that blows away from the tap, and the bloom grows back.
    function scatter(flower, x, y, fromX) {
      if (flower.element.classList.contains('blown')) return;
      flower.element.classList.add('blown');
      flower.timer = setTimeout(() => flower.element.classList.remove('blown'), 8000);
      if (document.body.dataset.motion !== 'gentle') return;
      // Away from the side that was tapped, or towards the open middle after a tap dead on.
      const wind = Math.abs(fromX - x) > 7 * scale ? Math.sign(x - fromX) : x < innerWidth / 2 ? 1 : -1;
      for (let i = 0; i < 44; i++) {
        const angle = Math.random() * 360, out = (6 + Math.random() * 24) * scale;
        const wisp = node('mk-wisp', '', field);
        const rad = angle * Math.PI / 180;
        const sx = x + Math.cos(rad) * out, sy = y + Math.sin(rad) * out;
        const dx = wind * (90 + Math.random() * 320) * scale, dy = (Math.random() * 220 - 180) * scale;
        const spin = (Math.random() - .5) * 420;
        const frame = (px, py, turn) => `translate(${fixed(px)}px, ${fixed(py)}px) rotate(${fixed(turn)}deg)`;
        wisp.animate([
          { transform: frame(sx, sy, angle), opacity: 1 },
          { transform: frame(sx + dx * .45, sy + dy * .3 - 30 * Math.random(), angle + spin * .5), opacity: .9, offset: .45 },
          { transform: frame(sx + dx, sy + dy, angle + spin), opacity: 0 }
        ], { duration: 2400 + Math.random() * 2200, easing: 'cubic-bezier(.2,.5,.5,1)', fill: 'both' })
          .finished.then(() => wisp.remove(), () => wisp.remove());
      }
    }

    // A tap is a harder touch: a bloom blows away, or a leaf droops and the shiver spreads.
    document.addEventListener('click', event => {
      if (event.button !== 0 || event.detail === 0 || !emptySpace(event)) return;
      const { clientX: x, clientY: y } = event;
      const flower = flowers.find(f => Math.hypot(x - f.x, y - f.y) < 36 * scale);
      if (flower) return scatter(flower, flower.x, flower.y, x);
      let touched = null, nearest = 60 * scale;
      leaves.forEach(leaf => leaf.pinnae.forEach(pinna => {
        const { distance } = reach(pinna, x, y);
        if (distance < nearest) { nearest = distance; touched = leaf; }
      }));
      if (!touched) return;
      clearTimeout(touched.timer);
      touched.element.classList.add('droop');
      touched.timer = setTimeout(() => touched.element.classList.remove('droop'), 7000);
      leaves.forEach(leaf => {
        const away = Math.hypot(leaf.x - touched.x, leaf.y - touched.y);
        if (away < 280 * scale) leaf.pinnae.forEach((pinna, i) => fold(pinna, 0, away * 2.6 + i * 110));
      });
    });
    addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(build, 200);
    });
    const changed = new MutationObserver(build);
    changed.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    changed.observe(document.body, { attributeFilter: ['data-show-scenery'] });
    build();
  })();

  const motionBtn = document.getElementById('motion');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const savedMotion = readSetting('nosleep-motion');
  let motionChoice = savedMotion === 'on' || savedMotion === 'off' ? savedMotion : null;
  function renderMotion() {
    clearTouchRipples();
    const enabled = motionChoice === 'on' || (motionChoice === null && !reducedMotion.matches);
    document.body.dataset.motion = enabled ? 'gentle' : 'still';
    motionBtn.textContent = enabled ? 'stillness off' : 'stillness on';
    motionBtn.setAttribute('aria-pressed', String(!enabled));
    motionBtn.setAttribute('aria-label', enabled ? 'Enable stillness: pause decorative motion' : 'Disable stillness: enable gentle decorative motion');
    syncWildlife();
  }
  motionBtn.addEventListener('click', () => {
    motionChoice = document.body.dataset.motion === 'gentle' ? 'off' : 'on';
    saveSetting('nosleep-motion', motionChoice);
    renderMotion();
  });
  reducedMotion.addEventListener('change', renderMotion);
  renderMotion();
  const displayOptions = document.querySelectorAll('#settings input[data-display]');
  function renderDisplay(option) {
    document.body.setAttribute(`data-show-${option.dataset.display}`, String(option.checked));
    if (option.dataset.display === 'scenery') {
      clearTouchRipples();
      if (!option.checked) stopPreview();
      syncWildlife(shownTime());
    }
  }
  displayOptions.forEach(option => {
    option.checked = readSetting(`nosleep-show-${option.dataset.display}`) !== 'false';
    renderDisplay(option);
    option.addEventListener('change', () => {
      renderDisplay(option);
      saveSetting(`nosleep-show-${option.dataset.display}`, String(option.checked));
    });
  });
  scheduleUpdates();
  renderState();
})();