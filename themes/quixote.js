// Quixote: rolling hills and windmills that emerge from fog.
(() => {
  const app = Stillwake;

  function raiseHills() {
    const rand = app.random;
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
      if (!app.state('quixote').active) return;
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
  }

  app.theme('quixote', {
    catalog: { group: 'Living landscapes', brief: 'Green hills, gathering windmills and a slow bank of fog.', colors: ['#dfd2b4', '#8da17b', '#71674f'] },
    copy: {
      line: 'The sails turn slowly. Still awake on the open plain at $(Get-Date -Format T)',
      ok: 'A little wind is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The wind fell quiet. Copy it by hand:',
      label: 'A windmill: open settings'
    },
    markup: {
      scene: `<div id="quixote-scene" class="scene" aria-hidden="true">
        <svg class="quixote-fields" viewBox="0 0 1440 420" preserveAspectRatio="none">
          <path class="hill-far" fill="#b5c49a"/>
          <path class="hill-mid" fill="#9fb381"/>
          <path class="hill-lines" d="M0 290C361 271 864 336 1440 254M0 350C432 320 916 380 1440 303" fill="none" stroke="#f6eacf" stroke-width="1.5" opacity=".25"/>
        </svg>
        <svg class="quixote-fields quixote-sand" viewBox="0 0 1440 420" preserveAspectRatio="none">
          <path class="hill-far" fill="#cbbd98"/>
          <path class="hill-mid" fill="#bdab85"/>
          <path class="hill-lines" d="M0 290C361 271 864 336 1440 254M0 350C432 320 916 380 1440 303" fill="none" stroke="#f6eacf" stroke-width="1.5" opacity=".25"/>
        </svg>
        <div class="quixote-windmill mill-front"><svg viewBox="0 0 160 240">
          <g id="mill-tower">
            <path d="M54 228 60 95Q80 81 100 95L106 228Z" fill="#d9d2b8"/>
            <path d="M86 92 100 95 106 228H88Z" fill="#c7ba98"/>
            <path d="M51 98 80 65 109 98Z" fill="#a19375"/>
            <path d="M72 228V207Q80 194 88 207V228Z" fill="#b7b098"/>
            <circle cx="79" cy="132" r="4" fill="#b7b098"/>
          </g>
        </svg><div class="mill-sails"><svg viewBox="0 0 160 240">
          <g stroke="#968d74" stroke-width="1.5" stroke-linejoin="round">
            <g id="mill-arm">
              <path d="M77 83 67 27 81 24 84 79Z" fill="#cdc4a8"/>
              <path d="M76 31 80 75M69 36 82 33M71 47 82 44M73 59 83 56M75 71 83 68" fill="none"/>
            </g>
            <use href="#mill-arm" transform="rotate(90 80 86)"/>
            <use href="#mill-arm" transform="rotate(180 80 86)"/>
            <use href="#mill-arm" transform="rotate(270 80 86)"/>
          </g>
          <circle cx="80" cy="86" r="4" fill="#968d74"/>
        </svg></div></div>
        <div class="quixote-windmill mill-middle"><svg viewBox="0 0 160 240">
          <use href="#mill-tower"/>
        </svg><div class="mill-sails"><svg viewBox="0 0 160 240">
          <g stroke="#968d74" stroke-width="1.5" stroke-linejoin="round">
            <use href="#mill-arm"/>
            <use href="#mill-arm" transform="rotate(90 80 86)"/>
            <use href="#mill-arm" transform="rotate(180 80 86)"/>
            <use href="#mill-arm" transform="rotate(270 80 86)"/>
          </g>
          <circle cx="80" cy="86" r="4" fill="#968d74"/>
        </svg></div></div>
        <div class="quixote-windmill mill-back"><svg viewBox="0 0 160 240">
          <use href="#mill-tower"/>
        </svg><div class="mill-sails"><svg viewBox="0 0 160 240">
          <g stroke="#968d74" stroke-width="1.5" stroke-linejoin="round">
            <use href="#mill-arm"/>
            <use href="#mill-arm" transform="rotate(90 80 86)"/>
            <use href="#mill-arm" transform="rotate(180 80 86)"/>
            <use href="#mill-arm" transform="rotate(270 80 86)"/>
          </g>
          <circle cx="80" cy="86" r="4" fill="#968d74"/>
        </svg></div></div>
      </div>`,
      art: `<svg class="art art-quixote" viewBox="0 0 64 44" aria-hidden="true">
        <path d="M26 41 28 20H36L38 41ZM25 20 32 13 39 20" style="fill: var(--ink); fill-opacity: .1; stroke: var(--ink); stroke-opacity: .6" stroke-width="1.5"/>
        <path d="M32 17 29 2M32 17 48 14M32 17 35 33M32 17 16 20" fill="none" style="stroke: var(--ink); stroke-opacity: .65" stroke-width="3" stroke-linecap="round"/>
        <circle cx="32" cy="17" r="2" style="fill: var(--ink)"/>
      </svg>`
    },
    // Laid out once the page has its theme, since the hills are measured against the circle.
    ready: raiseHills
  });
})();
