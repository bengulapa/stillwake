// Zen: the base look of the page, with a singing bowl for settings.
Stillwake.theme('zen', {
  catalog: { group: 'Quiet rituals', brief: 'Breathing rings and a singing bowl in warm twilight.', colors: ['#14131a', '#2f4a3f', '#b9a7c9'] },
  copy: {
    line: '*ding* breathe in, breathe out. Still awake at $(Get-Date -Format T)',
    ok: 'Ding. A calm breath is in your clipboard. Paste it into Windows PowerShell.',
    fail: 'The bowl fell silent. Copy it by hand:',
    label: 'A singing bowl: open settings'
  },
  markup: {
    art: `<svg class="art art-zen" viewBox="0 0 64 44" aria-hidden="true">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#c9a96e"/><stop offset="1" stop-color="#6e5530"/>
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="40" rx="22" ry="3" fill="#000" opacity=".25"/>
      <ellipse cx="32" cy="37" rx="15" ry="4" fill="#4a3f5c"/>
      <path d="M8 16h48c0 12-9 21-24 21S8 28 8 16z" fill="url(#bg)"/>
      <ellipse cx="32" cy="16" rx="24" ry="5" fill="#e0c88f"/>
      <ellipse cx="32" cy="16.5" rx="20" ry="3.4" fill="#3d3026"/>
      <path d="M16 22c2 6 7 10 13 11" stroke="#f1dfb0" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".4"/>
    </svg>`
  }
});
