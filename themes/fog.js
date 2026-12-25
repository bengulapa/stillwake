// Fog: a misty forest of tall trunks, each row dissolving into the next.
(() => {
  // Seven rows from the far back to the near front: [trunk colour, base line, ground band colour, trunk width, trunk positions].
  const ROWS = [
    ['#c4cdcf', 556, '#cdd5d6', 9, [40, 112, 176, 246, 318, 388, 452, 530, 606, 676, 742, 812, 884, 948, 1016, 1084, 1152]],
    ['#b3bec1', 566, '#c6cecf', 13, [8, 84, 150, 220, 296, 372, 470, 566, 648, 722, 792, 866, 930, 1002, 1076, 1170]],
    ['#9eabae', 578, '#b8c1c2', 19, [60, 196, 262, 420, 512, 690, 770, 838, 972, 1118]],
    ['#85949a', 592, '#a3adae', 27, [16, 128, 232, 352, 840, 904, 1034, 1150]],
    ['#5f6e73', 608, '#8b9695', 38, [92, 268, 404, 774, 988, 1136]],
    ['#36444a', 626, '#6f7a79', 52, [136, 304, 936, 1162]],
    ['#1a2328', 648, '#55605e', 70, [30, 176, 1108]]
  ];

  // A trunk tapers upward and is always a little different in width.
  function trunk(x, width, i, base) {
    const w = width * (.8 + (i * 37 % 9) / 22), top = w * .62, lean = (i % 3 - 1) * 3;
    return `M${(x - w / 2).toFixed(1)} ${base + 30}L${(x - top / 2 + lean).toFixed(1)} -10H${(x + top / 2 + lean).toFixed(1)}L${(x + w / 2).toFixed(1)} ${base + 30}Z`;
  }

  // One row: a veil of fog over the rows behind, its trunks fading out upward, and the ground band that hides their feet.
  function row([colour, base, band, width, xs], n) {
    const id = `fg-${n}`;
    return `<svg class="fg-row fg-row-${n}" viewBox="0 0 1200 750" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="${id}-fade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${base}">
          <stop offset="0" stop-color="${colour}" stop-opacity="0"/><stop offset=".42" stop-color="${colour}" stop-opacity=".82"/><stop offset="1" stop-color="${colour}"/>
        </linearGradient>
        <linearGradient id="${id}-veil" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${base}">
          <stop offset="0" stop-color="#dfe5e6" stop-opacity="0"/><stop offset=".55" stop-color="#dfe5e6" stop-opacity=".16"/><stop offset="1" stop-color="#dfe5e6" stop-opacity=".5"/>
        </linearGradient>
      </defs>
      ${n ? `<rect width="1200" height="750" fill="url(#${id}-veil)"/>` : ''}
      <path fill="url(#${id}-fade)" d="${xs.map((x, i) => trunk(x, width, i + n * 5, base)).join('')}"/>
      <ellipse cx="600" cy="${base + 190}" rx="1700" ry="190" fill="${band}"/>
    </svg>`;
  }
  const rows = ROWS.map(row);

  // Faint light shafts falling from the sun.
  const shafts = `<svg viewBox="0 0 1200 750" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="fg-shaft" gradientUnits="userSpaceOnUse" x1="0" y1="150" x2="0" y2="640">
      <stop offset="0" stop-color="#fff6dc" stop-opacity=".34"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/>
    </linearGradient></defs>
    <path fill="url(#fg-shaft)" d="M850 150L778 640H846ZM890 150L930 640H1012ZM920 150L1100 640H1170Z"/>
  </svg>`;

  Stillwake.theme('fog', {
    copy: {
      line: 'Walking on through the fog. Still awake at $(Get-Date -Format T)',
      ok: 'The path is in your clipboard. Paste it into Windows PowerShell.',
      fail: 'The mist swallowed it. Copy it by hand:',
      label: 'A tall trunk: open settings'
    },
    markup: {
      scene: `<div id="fog-scene" class="scene" aria-hidden="true">
        <div class="fg-sun"><div class="fg-glow"></div></div>
        ${rows[0]}${rows[1]}
        <div class="fg-mist fg-mist-1"></div>
        ${rows[2]}
        <div class="fg-shafts"><div>${shafts}</div></div>
        ${rows[3]}
        <div class="fg-mist fg-mist-2"></div>
        ${rows[4]}
        <div class="fg-mist fg-mist-3"></div>
        ${rows[5]}
        <div class="fg-mist fg-mist-4"></div>
        ${rows[6]}
        <div class="fg-floor"></div>
      </div>`,
      art: `<svg class="art art-fog" viewBox="0 0 64 44" aria-hidden="true">
        <path d="M18 44L21 4h6l3 40ZM40 44L42 12h4l3 32Z" style="fill: var(--ink)"/>
        <path d="M6 36H58M10 41H54" stroke="var(--ink)" stroke-width="2" stroke-linecap="round" opacity=".45"/>
      </svg>`
    }
  });
})();
