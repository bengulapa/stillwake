// Umwelt: one generative world, perceived through the senses of whichever creature your browser makes you.
// Every variable of the visitor moves something; nothing here is stored or sent.
(() => {
  const app = Stillwake;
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
  const creatureLabel = creature => CREATURES[creature].name.replace(/^(?:a|an) /, '');
  const creatureFor = browser => ({ Chromium: 'bee', Firefox: 'snake', Safari: 'bat', Edge: 'octopus' })[browser] || 'tick';
  let borrowedCreature = null;
  let environment = null, approximateLocation = null, locationPending = false, locationRevision = 0;
  let locationButton, forgetButton, locationNote, sense;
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

  function createSense() {
    const canvas = document.getElementById('umwelt-field');
    const ctx = canvas.getContext('2d');
    const eye = document.getElementById('umwelt-eye');
    const lore = document.getElementById('umwelt-lore');
    const TAU = Math.PI * 2;
    const between = app.random;
    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
    const pointer = { x: 0, y: 0, at: -1e9 };
    const MAX_PIXELS = 2.1e6;
    let items = null, itemsKey = '', comb = null, pulses = [], frame = null, last = 0, clock = 0, W = 0, H = 0, loreKey = '';

    const visible = () => document.documentElement.dataset.theme === 'umwelt' && !document.hidden &&
      document.body.dataset.showScenery !== 'false';

    function signals() {
      const env = currentEnvironment();
      const now = app.sky.shownTime();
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
        growth: 1 + Math.min(1, app.sessionMs() / 12e5) * .5,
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
        ['Time here', `${Math.floor(app.sessionMs() / 60000)} min awake`, 'the world grows as you stay (up to 20 minutes)']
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
      if (frame === null || event.button !== 0 || event.detail === 0 || !app.isEmptySpace(event.target)) return;
      pulses.push({ x: event.clientX, y: event.clientY, age: 0 });
      if (pulses.length > 6) pulses.shift();
    });
    // A saved wallpaper is drawn once at the display's full density.
    const redraw = full => { if (visible()) draw(signals(), 0, full); };
    return { sync, redraw };
  }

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
    if (document.documentElement.dataset.theme === 'umwelt') app.refresh();
  }
  function useLocation() {
    if (!navigator.geolocation || typeof navigator.geolocation.getCurrentPosition !== 'function' || !window.isSecureContext) {
      locationNote.textContent = 'Location is unavailable here. Use HTTPS or localhost in a supported browser. Still using time zone, not location.';
      return;
    }
    const request = ++locationRevision;
    approximateLocation = null;
    locationPending = true;
    renderLocationControls();
    locationNote.textContent = 'Waiting for your browser. Only an approximate region will be used; you can cancel.';
    app.refresh();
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
      if (document.documentElement.dataset.theme === 'umwelt') app.refresh();
    }, error => {
      if (request !== locationRevision) return;
      locationPending = false;
      locationNote.textContent = `Location unavailable: ${error.message || 'the browser could not determine a position'}. Still using time zone, not location.`;
      renderLocationControls();
    }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 });
  }

  app.theme('umwelt', {
    catalog: {
      group: 'Beyond the landscape', featured: true,
      brief: 'Borrow the senses of a bee, viper, bat, octopus or tick. Your browser, clock and attention shape a world of your own.',
      colors: ['#10162b', '#c5d2c6', '#b99ed1', '#f6c343']
    },
    indicator() {
      const env = currentEnvironment();
      return creatureLabel(borrowedCreature || creatureFor(env.browser));
    },
    copy: {
      line: 'Every creature lives in its own world. Still awake in yours at $(Get-Date -Format T)',
      ok: 'A new perspective is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The moment stayed private. Copy it by hand:',
      label: 'An open eye: open settings'
    },
    sky: {
      palette: [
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
      ],
      tint: () => BROWSER_TINT[currentEnvironment().browser]
    },
    markup: {
      scene: `<canvas id="umwelt-field" class="scene" aria-hidden="true"></canvas>
      <button id="umwelt-eye" type="button" data-wallpaper="hidden" aria-label="Whose eyes are these?" title="Whose eyes are these?" aria-haspopup="dialog" aria-controls="umwelt-lore">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M1 12Q12 1 23 12Q12 23 1 12Z" fill="none" stroke="currentColor" stroke-width="1.4"/>
          <circle cx="12" cy="12" r="4" fill="currentColor"/>
        </svg>
      </button>`,
      art: `<svg class="art art-umwelt" viewBox="0 0 64 44" aria-hidden="true">
        <ellipse cx="32" cy="22" rx="23" ry="13" fill="none" style="stroke: var(--ink); stroke-opacity: .55" stroke-width="1.5"/>
        <ellipse cx="32" cy="22" rx="13" ry="9" fill="none" style="stroke: var(--ink); stroke-opacity: .4" stroke-width="1.2"/>
        <circle cx="32" cy="22" r="3" style="fill: var(--ink); fill-opacity: .65"/>
      </svg>`,
      dialog: `<dialog id="umwelt-lore" class="theme-dialog" aria-labelledby="lore-title">
        <div class="settings-body">
          <div class="settings-heading">
            <h2 id="lore-title">You found the eye</h2>
            <button id="close-lore" class="theme-dialog-close" type="button" aria-label="Close">close</button>
          </div>
          <p>Every creature lives in its own world, made only of what it can sense. This one is made from yours. Open it somewhere else and it won't be the same.</p>
          <p id="lore-creature"></p>
          <fieldset>
            <legend>Borrow other eyes</legend>
            <div class="environment-actions" id="lore-eyes">
              <button type="button" data-creature="">mine</button>
              <button type="button" data-creature="bee">bee</button>
              <button type="button" data-creature="snake">snake</button>
              <button type="button" data-creature="bat">bat</button>
              <button type="button" data-creature="octopus">octopus</button>
              <button type="button" data-creature="tick">tick</button>
            </div>
          </fieldset>
          <dl id="lore-signals"></dl>
          <div class="environment-actions">
            <button id="use-location" type="button" aria-describedby="location-note">Use approximate location</button>
            <button id="forget-location" type="button" hidden>Forget location</button>
          </div>
          <p id="location-note" class="settings-note" role="status" aria-live="polite">Using time zone, not location.</p>
          <p class="settings-note">Nothing here is saved or sent by Stillwake. Location is optional and used only for this tab.</p>
          <p class="settings-note">An imagined world, not a map or weather report. Inspired by <a href="https://xkcd.com/1037/" target="_blank" rel="noopener">xkcd 1037, “Umwelt”</a>.</p>
        </div>
      </dialog>`
    },
    setup() {
      locationButton = document.getElementById('use-location');
      forgetButton = document.getElementById('forget-location');
      locationNote = document.getElementById('location-note');
      locationButton.addEventListener('click', useLocation);
      forgetButton.addEventListener('click', () => {
        forgetLocation(locationPending ?
          'Location request canceled. Dismiss any browser permission prompt still open. Using time zone, not location.' : undefined);
        locationButton.focus();
      });
      sense = createSense();
    },
    sync() {
      sense?.sync();
    },
    snapshot(full) {
      sense.redraw(full);
    },
    // Leaving forgets what was read about the visitor's device and cancels a pending location request.
    leave() {
      environment = null;
      if (locationPending) forgetLocation('Location request canceled on theme change. Using time zone, not location.');
    }
  });
})();
