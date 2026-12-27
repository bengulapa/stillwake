// Sea: layered swells that rise while awake. All motion is CSS.
Stillwake.theme('sea', {
  catalog: { group: 'Living landscapes', brief: 'Three seaglass water layers, from calm ripple to gentle swell.', colors: ['#31585e', '#608d91', '#b4d0cb'] },
  copy: {
    line: 'The tide rolls gently. Still awake by the sea at $(Get-Date -Format T)',
    ok: 'A sea breeze is in your clipboard. Paste it into Windows PowerShell.',
    fail: 'The tide slipped away. Copy it by hand:',
    label: 'A seashell: open settings'
  },
  markup: {
    scene: `<div id="sea-scene" class="scene" aria-hidden="true">
      <div class="sea-water">
        <!-- One svg per swell, so the compositor can slide each without repainting. -->
        <div class="sea-drift"><svg viewBox="0 0 2880 360" preserveAspectRatio="none">
          <path d="M0 84C240 36 480 36 720 84S1200 132 1440 84C1680 36 1920 36 2160 84S2640 132 2880 84V360H0Z" fill="#2c555d"/>
          <path class="sea-foam" d="M0 84C240 36 480 36 720 84S1200 132 1440 84C1680 36 1920 36 2160 84S2640 132 2880 84"/>
        </svg></div>
        <div class="sea-drift"><svg viewBox="0 0 2880 360" preserveAspectRatio="none">
          <path d="M0 154C240 118 480 118 720 154S1200 190 1440 154C1680 118 1920 118 2160 154S2640 190 2880 154V360H0Z" fill="#2a515a"/>
        </svg></div>
        <div class="sea-drift"><svg viewBox="0 0 2880 360" preserveAspectRatio="none">
          <path d="M0 228C240 207 480 207 720 228S1200 249 1440 228C1680 207 1920 207 2160 228S2640 249 2880 228V360H0Z" fill="#274d56"/>
          <path class="sea-foam" d="M0 228C240 207 480 207 720 228S1200 249 1440 228C1680 207 1920 207 2160 228S2640 249 2880 228"/>
        </svg></div>
      </div>
    </div>`,
    art: `<svg class="art art-sea" viewBox="0 0 64 44" aria-hidden="true">
      <path d="M13 28C8 19 12 10 19 13C20 4 29 5 32 11C36 4 44 7 45 14C54 12 58 22 50 29L36 38H28Z" style="fill: var(--ink); fill-opacity: .1; stroke: var(--ink); stroke-opacity: .65" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M19 14 29 34M32 12V34M45 15 35 34M13 25 27 35M51 25 37 35" fill="none" style="stroke: var(--ink); stroke-opacity: .4" stroke-width="1.2"/>
    </svg>`
  }
});
