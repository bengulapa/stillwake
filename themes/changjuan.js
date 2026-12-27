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
      <div class="cj-dawn"></div>
      <div class="cj-strip" id="cj-far"></div>
      <div class="cj-mist cj-mist-high"></div>
      <div class="cj-strip" id="cj-near"></div>
      <div class="cj-mist cj-mist-low"></div>
      <div class="cj-mist cj-mist-near"></div>
      <div class="cj-birds">
        <svg viewBox="0 0 90 50"><path d="M2 14q9-8 17 0q8-8 17 0M50 40q7-6 13 0q6-6 13 0M16 46q6-5 11 0q5-5 11 0"/></svg>
      </div>
      <div class="cj-seal"><svg viewBox="0 0 30 34"><rect width="30" height="34" rx="3" fill="#b8322a"/><rect x="4" y="4" width="22" height="26" rx="1" fill="none" stroke="#242f2c" stroke-width="1.5" opacity=".7"/></svg></div>
      <div class="cj-grain"></div>
    </div>`;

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
    addTile(strips[0]);
    addTile(strips[1]);
    // The two strips need their first tile before the rest can be measured.
    setTimeout(fill, 0);
    let timer = 0;
    addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(fill, 400); });
  }

  Stillwake.theme('changjuan', {
    catalog: { group: 'Ink & paint', brief: 'An endless ink handscroll that unrolls without hurry.', colors: ['#e3d2a8', '#38403b', '#b8322a'] },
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
