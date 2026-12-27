(() => {
  'use strict';

  // The scroll is drawn tile by tile: a few at first, then one more each time the strip has moved
  // a whole tile. Nothing runs per frame; the CSS carries the strips.
  const strips = [
    { layer: 'far', selector: '#cj-far', next: 0, tiles: [] },
    { layer: 'near', selector: '#cj-near', next: 0, tiles: [] }
  ];
  let started = false, queue = [], working = false;

  const scene = `
    <div class="scene changjuan" id="changjuan-scene" aria-hidden="true" data-wallpaper="lean">
      <div class="cj-silk"></div>
      <div class="cj-strip" id="cj-far"></div>
      <div class="cj-mist cj-mist-high"></div>
      <div class="cj-strip" id="cj-near"></div>
      <div class="cj-mist cj-mist-low"></div>
      <div class="cj-mist cj-mist-near"></div>
      <div class="cj-roller cj-roller-left"></div>
      <div class="cj-roller cj-roller-right"></div>
      <button type="button" class="cj-seal" id="cj-seal" aria-label="Quicken the scroll" data-pace="0"><svg viewBox="0 0 30 34" aria-hidden="true">
        <rect width="30" height="34" rx="3" fill="#b8322a"/>
        <g fill="none" stroke="#ece9e0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M7 16L12 7L16 12L20 6L24 16"/><path d="M15 16V21"/>
          <path d="M7 24q2.2-3 4.4 0t4.4 0t4.4 0t3.4 0"/><path d="M12 29.5h.1M21 29h.1"/></g></svg></button>    </div>`;

  function addTile(item) {
    const node = document.createElement('div');
    node.className = 'cj-tile';
    node.style.setProperty('--i', item.tiles.length);
    node.dataset.n = item.next++;
    item.tiles.push(node);
    document.querySelector(item.selector).append(node);
    queue.push({ item, node });
    work();
  }

  function paintTile({ item, node }) {
    if (!node.isConnected) return;
    const art = Stillwake.shanshuiTile(item.layer, +node.dataset.n);
    node.innerHTML = art.svg;
    requestAnimationFrame(() => node.classList.add('is-drawn'));
  }

  // One tile per idle moment, so the controls always stay responsive.
  function work() {
    if (working || !queue.length) return;
    working = true;
    const run = () => {
      paintTile(queue.shift());
      working = false;
      work();
    };
    const later = window.requestIdleCallback ? () => requestIdleCallback(run, { timeout: 600 }) : () => setTimeout(run, 60);
    requestAnimationFrame(() => setTimeout(later));
  }

  const tileWidth = () => {
    const probe = strips[1].tiles[0];
    return probe ? probe.offsetWidth : innerHeight * 1.6;
  };

  // The tiles on screen, one waiting just beyond the edge, and one being replaced.
  function fill() {
    const wanted = Math.ceil(innerWidth / Math.max(1, tileWidth())) + 2;
    strips.forEach(item => { while (item.tiles.length < wanted) addTile(item); });
  }

  // After each whole tile the oldest is dropped and a new one is drawn beyond the far edge, so the
  // scroll never reaches its end.
  function advance(event) {
    const item = strips.find(entry => document.querySelector(entry.selector) === event.target);
    if (!item || event.animationName.indexOf('cj-roll') !== 0) return;
    const old = item.tiles.shift();
    old.remove();
    item.tiles.forEach((node, index) => node.style.setProperty('--i', index));
    addTile(item);
  }

  function start() {
    strips.forEach(item => document.querySelector(item.selector).addEventListener('animationiteration', advance));
    // An easter egg: the seal quickens the scroll. The playback rate changes without a jump in position.
    const seal = document.getElementById('cj-seal');
    const paces = [1, 10, 40];
    let pace = 0;
    seal.addEventListener('click', () => {
      pace = (pace + 1) % paces.length;
      seal.dataset.pace = pace;
      strips.forEach(item => document.querySelector(item.selector).getAnimations().forEach(a => a.updatePlaybackRate(paces[pace])));
    });
    addTile(strips[0]);
    addTile(strips[1]);
    // The two strips need their first tile before the rest can be measured.
    setTimeout(fill, 0);
    let timer = 0;
    addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(fill, 400); });
  }

  Stillwake.theme('changjuan', {
    catalog: { group: 'Ink & paint', brief: 'An endless ink handscroll that unrolls without hurry.', colors: ['#ece9e0', '#33352f', '#b8322a'] },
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
      strips.forEach(item => item.tiles.forEach(node => {
        const box = node.getBoundingClientRect();
        const outside = full && (box.right < 0 || box.left > innerWidth);
        if (outside) node.dataset.wallpaper = 'hidden';
        else delete node.dataset.wallpaper;
      }));
    },
    sync(state) {
      if (!state.active || started) return;
      started = true;
      requestAnimationFrame(() => setTimeout(start));
    }
  });
})();
