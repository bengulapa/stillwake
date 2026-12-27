// Moon: a warm moon in tonight's phase that lights while awake, with drifting clouds.
(() => {
const NAMES = ['New moon', 'Waxing crescent moon', 'First quarter moon', 'Waxing gibbous moon',
  'Full moon', 'Waning gibbous moon', 'Last quarter moon', 'Waning crescent moon'];
let drawnHour = null;

// Degrees the Moon has moved ahead of the Sun: 0 new, 90 first quarter, 180 full, 270 last quarter.
// Mean motions plus the largest periodic terms (Meeus, Astronomical Algorithms, ch. 48), good to about a degree.
function elongation(date) {
  const rad = Math.PI / 180;
  const centuries = (date.getTime() / 864e5 - 10957.5) / 36525; // since 1 January 2000, noon UTC
  const mean = (297.8501921 + 445267.1114034 * centuries) * rad;
  const sun = (357.5291092 + 35999.0502909 * centuries) * rad;
  const moon = (134.9633964 + 477198.8675055 * centuries) * rad;
  const degrees = mean / rad + 6.289 * Math.sin(moon) - 2.1 * Math.sin(sun) + 1.274 * Math.sin(2 * mean - moon) +
    .658 * Math.sin(2 * mean) + .214 * Math.sin(2 * moon) + .11 * Math.sin(mean);
  return (degrees % 360 + 360) % 360;
}

function drawPhase() {
  // The real date, never state.now: previewing another hour must not change the phase.
  const date = new Date();
  const hour = Math.floor(date.getTime() / 36e5);
  if (hour === drawnHour) return;
  drawnHour = hour;
  const angle = elongation(date);
  const quarter = Math.round(angle / 90);
  // The four exact phases keep their names for about a day.
  const name = Math.abs(angle - quarter * 90) <= 6 ? NAMES[quarter % 4 * 2] : NAMES[Math.floor(angle / 90) * 2 + 1];
  // As seen from the northern hemisphere: a waxing moon is lit on the right.
  const waxing = angle < 180, cos = Math.cos(angle * Math.PI / 180);
  // The lit limb is a half circle; the terminator is half an ellipse bulging towards or away from it.
  document.getElementById('moon-lit-shape').setAttribute('d',
    `M220 70A80 80 0 0 ${waxing ? 1 : 0} 220 230A${(80 * Math.abs(cos)).toFixed(2)} 80 0 0 ${waxing === cos > 0 ? 0 : 1} 220 70Z`);
  document.getElementById('moon-surface').setAttribute('cx', waxing ? '68%' : '32%');
  document.getElementById('moon-edge').setAttribute('transform', waxing ? 'matrix(-1 0 0 1 440 0)' : '');
  document.getElementById('moon-view').setAttribute('aria-label', name);
  // The button's dark lettering only reads when light covers the middle of the disc.
  document.body.dataset.moonCenter = cos < -.45 ? 'lit' : 'shade';
}

Stillwake.theme('moon', {
  catalog: { group: 'Quiet rituals', brief: "Today's lunar phase, honey moonlight and drifting clouds.", colors: ['#12110f', '#554a38', '#e7c884'] },
  copy: {
    line: 'A star keeps watch in the warm moonlight at $(Get-Date -Format T), still awake',
    ok: 'A little starlight is in your clipboard. Paste it into Windows PowerShell.',
    fail: 'The star slipped behind a cloud. Copy it by hand:',
    label: 'A star: open settings'
  },
  sync({ active, hidden, scenery }) {
    if (active && !hidden && scenery) drawPhase();
  },
  markup: {
    orb: `<svg id="moon-view" class="moon-scene scene" viewBox="0 0 440 300" role="img">
        <defs>
          <clipPath id="moon-lit"><path id="moon-lit-shape"/></clipPath>
          <radialGradient id="moon-wash">
            <stop stop-color="#e8bd6d" stop-opacity=".16"/><stop offset="1" stop-color="#e8bd6d" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="moon-surface" cx="32%" cy="28%" r="80%">
            <stop stop-color="#f2d89a"/><stop offset=".65" stop-color="#ddba70"/><stop offset="1" stop-color="#b68b49"/>
          </radialGradient>
          <linearGradient id="cloud-mist" x1="0" y1="0" x2="0" y2="1">
            <stop stop-color="#bdab86" stop-opacity="0"/><stop offset=".55" stop-color="#bdab86" stop-opacity=".6"/><stop offset="1" stop-color="#bdab86" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <ellipse class="moonlight" cx="220" cy="150" rx="210" ry="148" fill="url(#moon-wash)"/>
        <circle cx="220" cy="150" r="80" fill="#3c3528"/>
        <g class="moonlight">
          <circle cx="220" cy="150" r="79.5" fill="#e7c884" fill-opacity=".08" stroke="#e7c884" stroke-opacity=".3"/>
        </g>
        <g class="moon-face" clip-path="url(#moon-lit)">
          <circle cx="220" cy="150" r="80" fill="url(#moon-surface)"/>
          <g fill="#80602e" opacity=".14">
            <ellipse cx="187" cy="115" rx="20" ry="26" transform="rotate(25 187 115)"/>
            <ellipse cx="239" cy="183" rx="27" ry="18" transform="rotate(-30 239 183)"/>
            <circle cx="252" cy="109" r="12"/><circle cx="191" cy="191" r="9"/>
          </g>
          <path id="moon-edge" d="M197 76a80 80 0 0 0-51 63" fill="none" stroke="#ffe8b4" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/>
        </g>
      </svg>
      <div class="moon-scene moon-clouds scene" aria-hidden="true">
        <div><svg viewBox="0 0 440 300"><path fill="url(#cloud-mist)" d="M-25 133Q10 88 55 102Q85 72 125 94Q165 83 195 108Q235 100 280 140Q227 151 170 142Q100 154 42 143Q5 148-25 133Z"/></svg></div>
        <div><svg viewBox="0 0 440 300"><path fill="url(#cloud-mist)" d="M152 206Q181 167 215 178Q250 151 285 172Q325 153 357 179Q403 165 466 209Q405 224 348 214Q280 230 225 214Q185 221 152 206Z"/></svg></div>
      </div>`,
    art: `<svg class="art art-moon" viewBox="0 0 64 44" aria-hidden="true">
      <path d="m32 7 4.6 9.3 10.3 1.5-7.5 7.3 1.8 10.3L32 30.5l-9.2 4.9 1.8-10.3-7.5-7.3 10.3-1.5Z" fill="#d8b576" stroke="#ead19a" stroke-linejoin="round"/>
    </svg>`
  }
});
})();
