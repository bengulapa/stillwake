(() => {
  'use strict';

  // The scroll is drawn tile by tile: a few at first, then one more each time the strip has moved
  // a whole tile. Each tile is painted once onto a canvas. Nothing runs per frame; the CSS carries
  // the strip.
  const tiles = [];
  let art = null, paper = null, strip = null, next = 0, started = false, working = false;

  const scene = `
    <div class="scene changjuan" id="changjuan-scene" aria-hidden="true" data-wallpaper="lean">
      <div class="cj-paper"></div>
      <div class="cj-strip" id="cj-strip"></div>
      <div class="cj-roller cj-roller-left"></div>
      <div class="cj-roller cj-roller-right"></div>
      <button type="button" class="cj-seal" id="cj-seal" aria-label="Quicken the scroll" data-pace="0"><svg viewBox="0 0 30 34" aria-hidden="true">
        <rect width="30" height="34" rx="3" fill="#b8322a"/>
        <g fill="none" stroke="#f0e4cc" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M7 16L12 7L16 12L20 6L24 16"/><path d="M15 16V21"/>
          <path d="M7 24q2.2-3 4.4 0t4.4 0t4.4 0t3.4 0"/><path d="M12 29.5h.1M21 29h.1"/></g></svg></button>
    </div>`;

  function addTile() {
    const canvas = document.createElement('canvas');
    canvas.className = 'cj-tile';
    canvas.width = canvas.height = 0;
    canvas.style.setProperty('--i', tiles.length);
    tiles.push({ canvas, n: next++, svg: '', height: 0 });
    strip.append(canvas);
    work();
  }

  // The ink is multiplied onto the grainy paper, as the original does in the browser.
  function print(tile, image) {
    const { canvas } = tile;
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d');
    // Carry the grain on from the tile before, whose width is this one's less the overlap.
    context.save();
    context.translate(-((tile.n * (image.width - 2 * image.height / 860)) % 512), 0);
    context.fillStyle = context.createPattern(paper, 'repeat');
    context.fillRect(0, 0, image.width + 512, image.height);
    context.restore();
    context.globalCompositeOperation = 'multiply';
    context.drawImage(image, 0, 0);
    canvas.classList.add('is-drawn');
  }

  const wantedHeight = tile => Math.round(Math.min(1500, tile.canvas.clientHeight * Math.min(devicePixelRatio, 1.5)));
  const isStale = tile => tile.svg && tile.canvas.clientHeight && Math.abs(wantedHeight(tile) - tile.height) > tile.height * .15;

  // One small step per idle moment, so the controls stay responsive: a tile is first composed
  // one object at a time, then printed.
  function work() {
    if (working) return;
    const tile = tiles.find(entry => !entry.height) || tiles.find(isStale);
    if (!tile) return;
    working = true;
    const done = () => { working = false; work(); };
    const run = () => {
      if (!tile.svg) {
        if (art.prepare(tile.n)) tile.svg = art.tile(tile.n, wantedHeight(tile) || 900);
        done();
        return;
      }
      const height = wantedHeight(tile) || 900;
      const url = URL.createObjectURL(new Blob([tile.svg.replace(/width="\d+" height="\d+"/,
        `width="${Math.round(height * 1026 / 860)}" height="${height}"`)], { type: 'image/svg+xml' }));
      const image = new Image();
      image.src = url;
      image.decode().then(() => {
        print(tile, image);
        tile.height = height;
      }).catch(error => {
        tile.height = height;
        console.warn('Changjuan could not draw a tile.', error);
      }).finally(() => {
        URL.revokeObjectURL(url);
        done();
      });
    };
    const later = window.requestIdleCallback ? () => requestIdleCallback(run, { timeout: 400 }) : () => setTimeout(run, 30);
    requestAnimationFrame(() => setTimeout(later));
  }

  // The tiles on screen, one waiting just beyond the edge, and one being replaced.
  function fill() {
    const width = tiles[0]?.canvas.offsetWidth || innerHeight * 1.19;
    const wanted = Math.ceil(innerWidth / Math.max(1, width)) + 2;
    while (tiles.length < wanted) addTile();
    work();
  }

  // After each whole tile the oldest is dropped and a new one is drawn beyond the far edge, so the
  // scroll never reaches its end.
  function advance(event) {
    if (event.target !== strip || event.animationName.indexOf('cj-roll') !== 0) return;
    tiles.shift().canvas.remove();
    tiles.forEach((tile, index) => tile.canvas.style.setProperty('--i', index));
    addTile();
  }

  function start() {
    art = Stillwake.shanshuiScroll();
    const source = Stillwake.shanshuiPaper();
    document.querySelector('.cj-paper').style.backgroundImage = `url(${source})`;
    strip = document.getElementById('cj-strip');
    strip.addEventListener('animationiteration', advance);
    // An easter egg: the seal quickens the scroll. The playback rate changes without a jump in position.
    const seal = document.getElementById('cj-seal');
    const paces = [1, 10, 40];
    let pace = 0;
    seal.addEventListener('click', () => {
      pace = (pace + 1) % paces.length;
      seal.dataset.pace = pace;
      strip.getAnimations().forEach(a => a.updatePlaybackRate(paces[pace]));
    });
    paper = new Image();
    paper.src = source;
    paper.decode().then(() => {
      fill();
      let timer = 0;
      addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(fill, 400); });
    });
  }

  Stillwake.theme('changjuan', {
    catalog: { group: 'Ink & paint', brief: 'An endless ink handscroll that unrolls without hurry.', colors: ['#f0e4cc', '#4a4640', '#b8322a'] },
    copy: {
      line: 'The scroll unrolls without hurry. $(Get-Date -Format T)',
      ok: 'The scroll unrolls; the watch holds',
      fail: 'The scroll stayed rolled: no wake lock',
      label: 'Changjuan'
    },
    markup: {
      scene,
      art: '<svg class="art art-changjuan" viewBox="0 0 64 44" aria-hidden="true"><rect class="cj-icon-paper" x="12" y="6" width="40" height="32" rx="1"/><path d="M12 32l9-14 6 8 8-14 8 12 9 8z"/><rect x="6" y="2" width="6" height="40" rx="3"/><rect x="52" y="2" width="6" height="40" rx="3"/></svg>'
    },
    // A wallpaper needs only the tiles in view.
    snapshot(full) {
      tiles.forEach(({ canvas }) => {
        const box = canvas.getBoundingClientRect();
        if (full && (!canvas.width || box.right < 0 || box.left > innerWidth)) canvas.dataset.wallpaper = 'hidden';
        else delete canvas.dataset.wallpaper;
      });
    },
    sync(state) {
      if (!state.active || started) return;
      started = true;
      requestAnimationFrame(() => setTimeout(start));
    }
  });
})();
