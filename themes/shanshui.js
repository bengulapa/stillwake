(() => {
  'use strict';

  // The painting is drawn once, the first time the theme is chosen, after the page has painted.
  let requested = false;

  function draw() {
    const scene = document.querySelector('#shanshui-scene');
    const layers = Stillwake.shanshui();
    scene.querySelectorAll('[data-layer]').forEach(node => { node.innerHTML = layers[node.dataset.layer]; });
    scene.classList.add('is-painted');
  }

  const scene = `
    <div class="scene shanshui" id="shanshui-scene" aria-hidden="true" data-wallpaper="lean">
      <div class="ss-silk"></div>
      <div class="ss-dawn"></div>
      <div class="ss-layer" data-layer="far"></div>
      <div class="ss-mist ss-mist-high"></div>
      <div class="ss-layer ss-peak ss-peak-left" data-layer="left"></div>
      <div class="ss-layer ss-peak ss-peak-right" data-layer="right"></div>
      <div class="ss-mist ss-mist-low"></div>
      <div class="ss-pool"></div>
      <div class="ss-layer" data-layer="water"></div>
      <div class="ss-layer ss-boat" data-layer="boat"></div>
      <div class="ss-mist ss-mist-near"></div>
      <div class="ss-layer ss-fore" data-layer="foreLeft"></div>
      <div class="ss-layer ss-fore" data-layer="foreRight"></div>
      <div class="ss-birds">
        <svg viewBox="0 0 90 50"><path d="M2 14q9-8 17 0q8-8 17 0M50 40q7-6 13 0q6-6 13 0M16 46q6-5 11 0q5-5 11 0"/></svg>
      </div>
      <div class="ss-grain"></div>
    </div>`;

  Stillwake.theme('shanshui', {
    catalog: { group: 'Ink & paint', brief: 'Misty ink mountains and a quiet fisherman on warm silk.', colors: ['#e3d2a8', '#38403b', '#7a2a20'] },
    copy: {
      line: 'The fisherman is in no hurry. $(Get-Date -Format T)',
      ok: 'Mist settles; the watch holds',
      fail: 'The mist closed in: no wake lock',
      label: 'Shan shui'
    },
    markup: {
      scene,
      art: '<svg class="art art-shanshui" viewBox="0 0 64 44" aria-hidden="true"><path class="ss-icon-far" d="M16 36C24 24 28 22 33 28c5-9 9-10 17 8z"/><path d="M2 36C8 30 9 8 15 6c4 3 5 13 8 17 3 3 4 9 6 13zM42 36c4-7 4-20 10-27 5 4 4 17 10 27z"/></svg>'
    },
    sync(state) {
      if (!state.active || requested) return;
      requested = true;
      requestAnimationFrame(() => setTimeout(draw));
    }
  });
})();
