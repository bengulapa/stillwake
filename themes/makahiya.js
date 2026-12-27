// Makahiya: Mimosa pudica seen from above. Touched leaves fold, then slowly open again.
(() => {
  const app = Stillwake;

  function growGarden() {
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
    const emptySpace = event => active() && app.isEmptySpace(event.target);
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
  }

  app.theme('makahiya', {
    catalog: { group: 'Living landscapes', brief: 'A dusk garden of shy leaves that fold beneath your touch.', colors: ['#0c1810', '#64815c', '#eab0d2'] },
    copy: {
      line: 'The makahiya leaves open again. Still awake at $(Get-Date -Format T)',
      ok: 'A shy leaf is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The leaves folded shut. Copy it by hand:',
      label: 'A makahiya sprig: open settings'
    },
    markup: {
      // data-wallpaper="lean": thousands of leaflets, so wallpaper export copies only the styles they use.
      scene: `<div id="makahiya-scene" class="scene" aria-hidden="true">
        <div class="mk-field" data-wallpaper="lean"></div>
      </div>`,
      art: `<svg class="art art-makahiya" viewBox="0 0 64 44" aria-hidden="true">
        <path d="M4 40Q22 30 34 22" fill="none" stroke="#9b7750" stroke-width="2" stroke-linecap="round"/>
        <path d="M12 34C9 29 10 25 13 24C16 27 16 31 12 34ZM21 29C17 23 19 19 22 18C25 21 25 25 21 29ZM30 25C26 19 28 14 31 13C34 16 34 21 30 25ZM16 34C22 35 24 38 24 40C20 41 17 39 16 34ZM26 28C32 29 35 33 35 35C30 36 27 33 26 28Z" fill="#7dab57"/>
        <circle cx="46" cy="14" r="11" fill="none" stroke="#e79ac9" stroke-width="5" stroke-dasharray=".8 2.4"/>
        <circle cx="46" cy="14" r="6" fill="#d773ae"/>
      </svg>`
    },
    // Grown once the page has its theme, since it only builds while makahiya is showing.
    ready: growGarden
  });
})();
