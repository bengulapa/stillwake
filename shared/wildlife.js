// Passing visitors that any theme can send across the window.
(() => {
  const app = Stillwake;
  const layer = document.getElementById('wildlife');
  const visitors = [];

  // Moves an element along a gentle wave from one side of the window to the other.
  function cross(el, { y, wave, duration, delay = 0, heading, leftward = Math.random() < .5 }) {
    const width = innerWidth + 240;
    const phase = app.random(0, Math.PI * 2);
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
    layer.append(el);
    el.animate(frames, { duration, delay, fill: 'both' }).onfinish = () => el.remove();
  }

  function creature(className, viewBox, markup) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    el.setAttribute('class', className);
    el.setAttribute('viewBox', viewBox);
    el.innerHTML = markup;
    return el;
  }

  // Calls `arrive` now and then while run(true). `first` and `every` are [min, max] delays in
  // milliseconds; `selector` matches this visitor's elements, removed whenever it starts or stops.
  function visitor({ selector, arrive, first, every }) {
    let running = false, timer = null;
    function run(on) {
      if (on === running) return;
      running = on;
      clearTimeout(timer);
      layer.querySelectorAll(selector).forEach(el => el.remove());
      if (!on) return;
      const visit = () => {
        arrive();
        timer = setTimeout(visit, app.random(...every));
      };
      timer = setTimeout(visit, app.random(...first));
    }
    visitors.push(run);
    return { run };
  }
  addEventListener('resize', () => {
    visitors.forEach(run => run(false));
    app.sync(app.sky.shownTime());
  });

  app.wildlife = { layer, cross, creature, visitor };
})();
