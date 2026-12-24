// Moon: a warm moon that lights while awake, with drifting clouds.
Stillwake.theme('moon', {
  copy: {
    line: 'A star keeps watch in the warm moonlight at $(Get-Date -Format T), still awake',
    ok: 'A little starlight is in your clipboard. Paste it into Windows PowerShell.',
    fail: 'The star slipped behind a cloud. Copy it by hand:',
    label: 'A star: open settings'
  },
  markup: {
    orb: `<svg class="moon-scene scene" viewBox="0 0 440 300" aria-hidden="true">
        <defs>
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
        <g class="moon-face">
          <circle cx="220" cy="150" r="80" fill="url(#moon-surface)"/>
          <g fill="#80602e" opacity=".14">
            <ellipse cx="187" cy="115" rx="20" ry="26" transform="rotate(25 187 115)"/>
            <ellipse cx="239" cy="183" rx="27" ry="18" transform="rotate(-30 239 183)"/>
            <circle cx="252" cy="109" r="12"/><circle cx="191" cy="191" r="9"/>
          </g>
          <path d="M197 76a80 80 0 0 0-51 63" fill="none" stroke="#ffe8b4" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/>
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
