// Stillwake core: the wake lock, usage timer, settings, wallpaper and theme switching.
// It knows nothing about individual themes. Each one in themes/ registers itself with
// Stillwake.theme(); see docs/adding-a-theme.md.
window.Stillwake = (() => {
  const themes = new Map();
  const root = document.documentElement;
  const btn = document.getElementById('toggle');
  const statusEl = document.getElementById('status');
  const timerEl = document.getElementById('timer');
  const statsEl = document.getElementById('stats');
  const clockEl = document.getElementById('clock');
  const dateEl = document.getElementById('date');
  const themeIndicator = document.getElementById('theme-creature');

  const notice = document.getElementById('notice');
  const pad = n => String(n).padStart(2, '0');
  const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const message = error => error instanceof Error ? error.message : String(error);
  const random = (min, max) => min + Math.random() * (max - min);
  let wakeLock = null, requested = false, pending = false, releasing = false, revision = 0;
  let accountedAt = null, sessionMs = 0, lastSaved = 0, timer = null, failure = '';
  let history = {};

  function readSetting(key) {
    try { return localStorage.getItem(key); }
    catch (error) {
      notice.textContent = `Browser storage is unavailable. Changes will last only on this page. ${message(error)}`;
      return null;
    }
  }

  function saveSetting(key, value) {
    try { localStorage.setItem(key, value); }
    catch (error) {
      notice.textContent = `Could not save locally. Keep-awake controls still work. ${message(error)}`;
      document.getElementById('settings-notice').textContent = notice.textContent;
    }
  }

  const savedHistory = readSetting('nosleep-log');
  if (savedHistory !== null) {
    try {
      const parsed = JSON.parse(savedHistory);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) ||
          !Object.entries(parsed).every(([key, value]) => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || typeof value !== 'number' || !Number.isFinite(value) || value < 0) return false;
            const [year, month, day] = key.split('-').map(Number);
            return dayKey(new Date(year, month - 1, day)) === key;
          })) throw new Error('Invalid usage-history format.');
      history = parsed;
    } catch (error) {
      notice.textContent = `Saved usage history could not be read. New usage will be tracked separately. ${message(error)}`;
    }
  }

  const currentTheme = () => themes.get(root.dataset.theme);
  // What a theme needs to decide whether to show and move its scenery.
  const state = (name, now = new Date()) => ({
    active: root.dataset.theme === name,
    awake: wakeLock !== null,
    hidden: document.hidden,
    gentle: document.body.dataset.motion === 'gentle',
    scenery: document.body.dataset.showScenery !== 'false',
    now
  });
  // The central resync: every state change ends up here.
  function sync(now = new Date()) {
    app.sky.sync({ ...state(root.dataset.theme, now), stars: Boolean(currentTheme()?.stars) });
    themes.forEach(theme => theme.sync?.(state(theme.name, now)));
    const indicator = currentTheme()?.indicator?.() || '';
    themeIndicator.hidden = !indicator;
    themeIndicator.textContent = indicator;
    themeIndicator.title = indicator ? `Current creature: ${indicator}` : '';
    themeIndicator.setAttribute('aria-label', indicator ? `Current creature: ${indicator}` : '');
  }
  // Brief effects from taps are cleared when the scene rests or changes.
  const settle = () => themes.forEach(theme => theme.settle?.());

  // Attribute each acquired interval to local calendar days, including overnight sessions.
  function checkpoint(now = Date.now(), persist = false) {
    if (wakeLock && accountedAt !== null) {
      let cursor = accountedAt;
      while (cursor < now) {
        const date = new Date(cursor);
        const midnight = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1).getTime();
        const end = Math.min(midnight, now);
        const elapsed = end - cursor;
        const key = dayKey(date);
        history[key] = (history[key] || 0) + elapsed / 1000;
        sessionMs += elapsed;
        cursor = end;
      }
      accountedAt = now;
      if (persist || now - lastSaved >= 15000) {
        saveSetting('nosleep-log', JSON.stringify(history));
        lastSaved = now;
      }
    }
  }

  function renderStats() {
    const now = new Date();
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
    let week = 0;
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      week += history[dayKey(date)] || 0;
    }
    const minutes = Math.floor(week / 60);
    statsEl.textContent = `Today: ${Math.floor((history[dayKey(now)] || 0) / 60)} min | This Week: ${Math.floor(minutes / 60)} hr ${minutes % 60} min`;
  }

  function renderState() {
    const held = wakeLock !== null;
    document.body.classList.toggle('on', held);
    btn.setAttribute('aria-pressed', String(held));
    btn.setAttribute('aria-busy', String(pending || releasing));
    btn.disabled = releasing;
    btn.textContent = releasing ? 'resting' : held ? 'awake' : pending ? 'cancel' : requested ? 'retry' : 'rest';
    btn.setAttribute('aria-label', held ? 'Allow the screen to sleep' : pending ? 'Cancel wake-lock request' : 'Keep the screen awake');
    statusEl.textContent = failure || (releasing ? 'Releasing the wake lock.' :
      held ? 'The screen will stay awake. Tap to let it rest.' :
      pending ? 'Asking the browser to stay awake. Tap to cancel.' :
      requested ? 'Wake lock paused or released. Return to this tab or tap to retry.' :
      'Tap to keep the screen awake');
    statusEl.classList.toggle('is-error', Boolean(failure || (requested && !held && !pending && !releasing)));
    sync();
    update();
  }

  async function acquire() {
    if (!requested || wakeLock || pending || document.visibilityState !== 'visible') return;
    if (!navigator.wakeLock || typeof navigator.wakeLock.request !== 'function') {
      failure = 'Screen Wake Lock is unavailable here. Try a supported browser on HTTPS or localhost.';
      renderState();
      return;
    }
    const attempt = ++revision;
    pending = true;
    failure = '';
    renderState();
    try {
      const lock = await navigator.wakeLock.request('screen');
      if (attempt !== revision || !requested || document.visibilityState !== 'visible') {
        await lock.release();
        return;
      }
      if (lock.released) throw new Error('The browser released the wake lock before it became active.');
      wakeLock = lock;
      accountedAt = Date.now();
      lock.addEventListener('release', () => {
        if (wakeLock !== lock) return;
        checkpoint(Date.now(), true);
        wakeLock = null;
        accountedAt = null;
        renderState();
      }, { once: true });
    } catch (error) {
      if (attempt === revision) failure = `Could not keep awake: ${message(error)} Tap to retry.`;
      else notice.textContent = `A cancelled wake-lock request could not be cleaned up: ${message(error)}`;
    } finally {
      if (attempt === revision) {
        pending = false;
        renderState();
      }
    }
  }

  async function releaseHeld() {
    const lock = wakeLock;
    if (!lock) return;
    checkpoint(Date.now(), true);
    releasing = true;
    renderState();
    try {
      await lock.release();
      if (wakeLock === lock) {
        wakeLock = null;
        accountedAt = null;
      }
    } catch (error) {
      requested = true;
      failure = `Could not release the wake lock: ${message(error)} Tap to try stopping again.`;
    } finally {
      releasing = false;
      renderState();
    }
  }

  btn.addEventListener('click', async () => {
    if (releasing) return;
    if (wakeLock || pending) {
      requested = false;
      revision++;
      pending = false;
      failure = '';
      await releaseHeld();
      renderState();
    } else {
      if (!requested) sessionMs = 0;
      requested = true;
      await acquire();
    }
  });

  document.addEventListener('visibilitychange', async () => {
    const hidden = document.visibilityState !== 'visible';
    document.body.classList.toggle('hidden-page', hidden);
    if (hidden) {
      settle();
      revision++;
      pending = false;
      await releaseHeld();
    } else if (!releasing) {
      await acquire();
    }
    scheduleUpdates();
    renderState();
  });

  window.addEventListener('pagehide', () => {
    settle();
    checkpoint(Date.now(), true);
    requested = false;
    revision++;
    pending = false;
    clearInterval(timer);
    void releaseHeld();
  });
  window.addEventListener('pageshow', scheduleUpdates);

  function paintTime() {
    const n = app.sky.shownTime();
    app.sky.paint(currentTheme()?.sky, n);
    sync(n);
    clockEl.textContent = n.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    dateEl.textContent = n.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  }
  function update() {
    checkpoint();
    paintTime();
    const seconds = Math.floor(sessionMs / 1000);
    timerEl.textContent = `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;
    renderStats();
  }
  function scheduleUpdates() {
    clearInterval(timer);
    update();
    if (document.visibilityState === 'visible') timer = setInterval(update, 1000);
  }

  const MAKE_SCRIPT = line => [
    '& {',
    '  $ErrorActionPreference = \'Stop\'',
    '  if ($ExecutionContext.SessionState.LanguageMode -ne \'FullLanguage\') {',
    '    throw \'A little pause in the stillness: COM automation is blocked in this PowerShell language mode. Try Stillwake in a supported browser, or ask your administrator for an approved FullLanguage environment. No ripples sent.\'',
    '  }',
    '  $s = New-Object -ComObject WScript.Shell -ErrorAction Stop',
    '  while ($true) {',
    '    $s.SendKeys(\'{F15}\')',
    '    Write-Host "' + line + '"',
    '    Start-Sleep -Seconds 60',
    '  }',
    '}'
  ].join('\n');
  const pebble = document.getElementById('pebble');
  const settings = document.getElementById('settings');
  const copyScript = document.getElementById('copy-script');
  const toast = document.getElementById('toast');
  const manualCopy = document.getElementById('manual-copy');
  const scriptText = document.getElementById('script-text');
  let toastTimer = null;
  function setSettingsOpen(open) {
    if (open) {
      document.getElementById('settings-notice').textContent = notice.textContent;
      settings.showModal();
    } else settings.close();
    pebble.setAttribute('aria-expanded', String(open));
  }
  pebble.addEventListener('click', () => {
    setSettingsOpen(!settings.open);
    pebble.classList.remove('plink');
    requestAnimationFrame(() => pebble.classList.add('plink'));
  });
  document.getElementById('close-settings').addEventListener('click', () => setSettingsOpen(false));
  settings.addEventListener('close', () => {
    pebble.setAttribute('aria-expanded', 'false');
    pebble.focus();
  });
  settings.addEventListener('click', event => {
    if (event.target === settings) {
      const bounds = settings.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) setSettingsOpen(false);
    }
  });

  function wallpaperSnapshot() {
    const excluded = 'header, footer, #toggle, #status, #timer, #notice, #sky-preview, #save-wallpaper, [data-wallpaper="hidden"], noscript, script, animate, animateTransform';
    const localStyle = value => value.replace(/url\(["']?[^)"']*#([^)"']+)["']?\)/g, 'url(#$1)');
    // Scenes marked data-wallpaper="lean" have thousands of elements: copying only what such art
    // sets in CSS keeps the export quick.
    const leanProperties = ('display position top right bottom left width height margin-top margin-left box-sizing ' +
      'overflow-x overflow-y transform transform-origin opacity background-color background-image background-size ' +
      'border-radius border-style border-width border-color padding ' +
      'fill stroke stroke-width stroke-linecap').split(' ');
    function readStyle(source, pseudo) {
      source.getBoundingClientRect();
      const style = getComputedStyle(source, pseudo);
      const names = source.closest('[data-wallpaper="lean"]') ? leanProperties : Array.from(style);
      return {
        content: style.content,
        properties: names.map(property => [property, localStyle(style.getPropertyValue(property))])
      };
    }
    function freezeStyle(target, style) {
      for (const [property, value] of style.properties) {
        target.style.setProperty(property, value);
      }
      target.style.animation = 'none';
      target.style.transition = 'none';
    }
    const styles = new Map();
    // Computed styles are live: capture the whole scene before cloning or writing styles.
    function captureScene(source) {
      const html = source.namespaceURI === 'http://www.w3.org/1999/xhtml' && !source.closest('[data-wallpaper="lean"] *');
      styles.set(source, {
        self: readStyle(source),
        before: html ? readStyle(source, '::before') : null,
        after: html ? readStyle(source, '::after') : null
      });
      if (!source.matches(excluded)) {
        for (const child of source.children) {
          if (!child.matches('script, noscript, animate, animateTransform')) captureScene(child);
        }
      }
    }
    function copyScene(source) {
      // Cloning a canvas drops its pixels, so carry them across as an image.
      const painted = source.localName === 'canvas' && source.width > 0;
      const clone = painted ? document.createElement('img') : source.cloneNode(false);
      if (painted) clone.src = source.toDataURL();
      const style = styles.get(source);
      freezeStyle(clone, style.self);
      // Keep the occupied layout, but never serialize interface text or controls.
      if (source.matches(excluded)) {
        clone.style.visibility = 'hidden';
        return clone;
      }
      function addPseudo(pseudo) {
        if (!pseudo || pseudo.content === 'none' || pseudo.content === 'normal') return;
        const layer = document.createElement('div');
        freezeStyle(layer, pseudo);
        clone.append(layer);
      }
      addPseudo(style.before);
      for (const child of source.children) {
        if (!child.matches('script, noscript, animate, animateTransform')) clone.append(copyScene(child));
      }
      addPseudo(style.after);
      return clone;
    }
    const width = innerWidth, height = innerHeight;
    captureScene(document.body);
    const scene = copyScene(document.body);
    scene.style.width = `${width}px`;
    scene.style.height = `${height}px`;
    scene.style.minHeight = '0';
    scene.style.overflow = 'hidden';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    const content = document.createElementNS(svg.namespaceURI, 'foreignObject');
    content.setAttribute('width', '100%');
    content.setAttribute('height', '100%');
    content.append(scene);
    svg.append(content);
    return { width, height, svg: new XMLSerializer().serializeToString(svg) };
  }
  // Canvas art may redraw at full density for the picture, then return to its usual size.
  const prepareSnapshot = full => themes.forEach(theme => theme.snapshot?.(full));
  const wallpaperButton = document.getElementById('save-wallpaper');
  wallpaperButton.addEventListener('keydown', event => {
    if (event.key === 'Escape') wallpaperButton.classList.add('tooltip-dismissed');
  });
  ['pointerenter', 'focus'].forEach(type => wallpaperButton.addEventListener(type, () => {
    wallpaperButton.classList.remove('tooltip-dismissed');
  }));
  const wallpaperStatus = document.getElementById('wallpaper-status');
  let wallpaperStatusTimer = null;
  wallpaperButton.addEventListener('click', async () => {
    const capturedAt = new Date();
    const timestamp = `${dayKey(capturedAt)}-${pad(capturedAt.getHours())}${pad(capturedAt.getMinutes())}${pad(capturedAt.getSeconds())}-${String(capturedAt.getMilliseconds()).padStart(3, '0')}`;
    clearTimeout(wallpaperStatusTimer);
    wallpaperButton.disabled = true;
    wallpaperButton.setAttribute('aria-busy', 'true');
    wallpaperStatus.textContent = 'Preparing your wallpaper...';
    try {
      await new Promise(resolve => requestAnimationFrame(resolve));
      prepareSnapshot(true);
      let snapshot;
      try {
        snapshot = wallpaperSnapshot();
      } finally {
        prepareSnapshot(false);
      }
      const theme = root.dataset.theme;
      const image = new Image();
      image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(snapshot.svg)}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      const scale = devicePixelRatio;
      canvas.width = Math.round(snapshot.width * scale);
      canvas.height = Math.round(snapshot.height * scale);
      const context = canvas.getContext('2d');
      if (!context) throw new Error('This browser cannot create a wallpaper image.');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const png = await new Promise((resolve, reject) => {
        canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG encoding failed.')), 'image/png');
      });
      const url = URL.createObjectURL(png);
      const link = document.createElement('a');
      link.href = url;
      link.download = `stillwake-${theme}-${canvas.width}x${canvas.height}-${timestamp}.png`;
      document.body.append(link);
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      try {
        link.click();
      } finally {
        link.remove();
      }
      wallpaperStatus.textContent = 'Wallpaper download started.';
      wallpaperStatusTimer = setTimeout(() => { wallpaperStatus.textContent = ''; }, 8000);
    } catch (error) {
      wallpaperStatus.textContent = `Could not save the wallpaper. ${message(error)}`;
    } finally {
      wallpaperButton.disabled = false;
      wallpaperButton.setAttribute('aria-busy', 'false');
    }
  });
  copyScript.addEventListener('click', async () => {
    const c = currentTheme().copy;
    const script = MAKE_SCRIPT(c.line);
    copyScript.disabled = true;
    copyScript.setAttribute('aria-busy', 'true');
    clearTimeout(toastTimer);
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard access is unavailable.');
      await navigator.clipboard.writeText(script);
      manualCopy.hidden = true;
      toast.textContent = c.ok;
      toastTimer = setTimeout(() => { toast.textContent = ''; }, 8000);
    } catch (error) {
      toast.textContent = `${c.fail} Your browser blocked automatic copying. ${message(error)}`;
      manualCopy.hidden = false;
      manualCopy.open = true;
      scriptText.value = script;
      if (settings.open) {
        scriptText.focus();
        scriptText.select();
      }
    } finally {
      copyScript.disabled = false;
      copyScript.setAttribute('aria-busy', 'false');
    }
  });

  const themeFavorites = document.getElementById('theme-favorites');
  const openThemePicker = document.getElementById('open-theme-picker');
  const themePicker = document.getElementById('theme-picker');
  const closeThemePicker = document.getElementById('close-theme-picker');
  const themeOptions = document.getElementById('theme-options');
  const themePickerNotice = document.getElementById('theme-picker-notice');
  let favoriteThemes = [];
  const defaultFavorites = ['pond', 'zen', 'moon', 'hours'];

  function setTheme(name) {
    themes.forEach(theme => { if (theme.name !== name) theme.leave?.(); });
    settle();
    app.sky.stopPreview();
    const theme = themes.get(name);
    root.dataset.theme = name;
    // Shared sky styles key off these, so CSS never needs a list of theme names.
    root.toggleAttribute('data-sky', Boolean(theme.sky));
    root.toggleAttribute('data-stars', Boolean(theme.stars));
    paintTime();
    themeFavorites.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.theme === name));
    });
    showActiveTheme();
    themeOptions.querySelectorAll('[data-theme-choice]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.themeChoice === name));
    });
    pebble.setAttribute('aria-label', theme.copy.label);
    pebble.title = 'Open settings';
    if (!manualCopy.hidden) scriptText.value = MAKE_SCRIPT(theme.copy.line);
    sync();
  }

  function normalizeFavorites(saved) {
    let names = [];
    try {
      const parsed = JSON.parse(saved || 'null');
      if (Array.isArray(parsed)) names = parsed.filter(name => typeof name === 'string');
    } catch (error) {
      notice.textContent = `Saved favorites could not be read. Using the default themes. ${message(error)}`;
    }
    names = [...new Set(names)].filter(name => themes.has(name)).slice(0, 4);
    if (names.length >= 1) return names;
    for (const name of [...defaultFavorites, ...themes.keys()]) {
      if (names.length >= 4) break;
      if (!names.includes(name) && themes.has(name)) names.push(name);
    }
    return names.length >= 1 ? names : [...themes.keys()].slice(0, 1);
  }

  function saveFavorites() {
    saveSetting('nosleep-favorite-themes', JSON.stringify(favoriteThemes));
  }

  function footerButton(name) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.theme = name;
    button.textContent = name;
    button.setAttribute('aria-pressed', String(root.dataset.theme === name));
    button.addEventListener('click', () => {
      setTheme(name);
      saveSetting('nosleep-theme', name);
    });
    return button;
  }

  // An unpinned theme stays in the footer while selected, without being saved as a pin.
  // Only that extra button is replaced, so focus stays on a clicked pin.
  function showActiveTheme() {
    themeFavorites.querySelector('.theme-temporary')?.remove();
    const name = root.dataset.theme;
    if (!name || favoriteThemes.includes(name)) return;
    const button = footerButton(name);
    button.className = 'theme-temporary';
    button.title = 'Shown while selected. Pin it from All themes to keep it.';
    themeFavorites.append(button);
  }

  function renderThemePicker() {
    themePickerNotice.textContent = `${favoriteThemes.length} of 4 themes pinned. Keep at least one pinned.`;
    themeFavorites.replaceChildren(...favoriteThemes.map(footerButton));
    showActiveTheme();

    themeOptions.replaceChildren();
    const groups = new Map();
    themes.forEach(theme => {
      const catalog = theme.catalog;
      const groupName = catalog?.group || 'More scenes';
      if (!groups.has(groupName)) {
        const section = document.createElement('section');
        section.className = 'theme-group';
        const heading = document.createElement('h3');
        heading.textContent = groupName;
        const list = document.createElement('div');
        list.className = 'theme-group-list';
        list.setAttribute('role', 'list');
        section.append(heading, list);
        groups.set(groupName, { section, list, featured: Boolean(catalog?.featured) });
      }
      const row = document.createElement('div');
      row.className = 'theme-option';
      row.classList.toggle('theme-featured', Boolean(catalog?.featured));
      row.setAttribute('role', 'listitem');

      const choice = document.createElement('button');
      choice.type = 'button';
      choice.dataset.themeChoice = theme.name;
      if (catalog?.colors) {
        const swatches = document.createElement('span');
        swatches.className = 'theme-swatches';
        swatches.setAttribute('aria-hidden', 'true');
        catalog.colors.forEach(color => {
          const swatch = document.createElement('i');
          swatch.style.backgroundColor = color;
          swatches.append(swatch);
        });
        choice.append(swatches);
      }
      const copy = document.createElement('span');
      copy.className = 'theme-choice-copy';
      const title = document.createElement('span');
      title.className = 'theme-choice-title';
      title.textContent = theme.name;
      if (catalog?.featured) {
        const badge = document.createElement('span');
        badge.className = 'theme-featured-badge';
        badge.textContent = 'Featured';
        title.append(badge);
      }
      copy.append(title);
      if (catalog?.brief) {
        const brief = document.createElement('span');
        brief.className = 'theme-brief';
        brief.textContent = catalog.brief;
        copy.append(brief);
      }
      choice.append(copy);
      choice.setAttribute('aria-pressed', String(root.dataset.theme === theme.name));
      choice.addEventListener('click', () => {
        setTheme(theme.name);
        saveSetting('nosleep-theme', theme.name);
        themePicker.close();
      });

      const favorite = document.createElement('button');
      const pinned = favoriteThemes.includes(theme.name);
      favorite.type = 'button';
      favorite.className = 'theme-pin';
      favorite.dataset.themeFavorite = theme.name;
      favorite.setAttribute('aria-label', `${pinned ? 'Unpin' : 'Pin'} ${theme.name}`);
      favorite.setAttribute('aria-pressed', String(pinned));
      favorite.disabled = pinned ? favoriteThemes.length === 1 : favoriteThemes.length === 4;
      favorite.title = favorite.disabled
        ? pinned ? 'Keep at least one theme pinned.' : 'Unpin a theme before pinning another.'
        : `${pinned ? 'Unpin' : 'Pin'} ${theme.name}`;
      favorite.setAttribute('aria-describedby', 'theme-picker-notice');
      favorite.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h8l-1 7 3 3v2H6v-2l3-3Z"/><path d="M12 15v6"/></svg>';
      favorite.addEventListener('click', () => {
        favoriteThemes = pinned
          ? favoriteThemes.filter(name => name !== theme.name)
          : [...favoriteThemes, theme.name];
        saveFavorites();
        renderThemePicker();
        themeOptions.querySelector(`[data-theme-favorite="${theme.name}"]`).focus();
      });

      row.append(choice, favorite);
      groups.get(groupName).list.append(row);
    });
    [...groups.values()].sort((a, b) => Number(b.featured) - Number(a.featured))
      .forEach(group => themeOptions.append(group.section));
  }

  function setThemePickerOpen(open) {
    if (open) {
      themePicker.showModal();
    } else themePicker.close();
    openThemePicker.setAttribute('aria-expanded', String(open));
  }

  openThemePicker.addEventListener('click', () => setThemePickerOpen(!themePicker.open));
  closeThemePicker.addEventListener('click', () => setThemePickerOpen(false));
  themePicker.addEventListener('close', () => {
    openThemePicker.setAttribute('aria-expanded', 'false');
    openThemePicker.focus();
  });
  themePicker.addEventListener('click', event => {
    if (event.target === themePicker) {
      const bounds = themePicker.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) setThemePickerOpen(false);
    }
  });

  // Adds a theme's elements to the page. Scene roots use class="scene" so they can all be hidden at once.
  function mount({ name, markup = {} }) {
    if (markup.scene) document.getElementById('sky-preview').insertAdjacentHTML('beforebegin', markup.scene);
    if (markup.orb) btn.insertAdjacentHTML('beforebegin', markup.orb);
    if (markup.art) pebble.insertAdjacentHTML('beforeend', markup.art);
    if (markup.dialog) wallpaperStatus.insertAdjacentHTML('beforebegin', markup.dialog);
  }

  const motionBtn = document.getElementById('motion');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const savedMotion = readSetting('nosleep-motion');
  let motionChoice = savedMotion === 'on' || savedMotion === 'off' ? savedMotion : null;
  function renderMotion() {
    settle();
    const enabled = motionChoice === 'on' || (motionChoice === null && !reducedMotion.matches);
    document.body.dataset.motion = enabled ? 'gentle' : 'still';
    motionBtn.textContent = enabled ? 'stillness off' : 'stillness on';
    motionBtn.setAttribute('aria-pressed', String(!enabled));
    motionBtn.setAttribute('aria-label', enabled ? 'Enable stillness: pause decorative motion' : 'Disable stillness: enable gentle decorative motion');
    sync();
  }
  motionBtn.addEventListener('click', () => {
    motionChoice = document.body.dataset.motion === 'gentle' ? 'off' : 'on';
    saveSetting('nosleep-motion', motionChoice);
    renderMotion();
  });
  reducedMotion.addEventListener('change', renderMotion);
  const displayOptions = document.querySelectorAll('#settings input[data-display]');
  function renderDisplay(option) {
    document.body.setAttribute(`data-show-${option.dataset.display}`, String(option.checked));
    if (option.dataset.display === 'scenery') {
      settle();
      if (!option.checked) app.sky.stopPreview();
      sync(app.sky.shownTime());
    }
  }

  // Runs after every theme file has registered. Themes appear in the order their scripts load.
  function start() {
    themes.forEach(mount);
    themes.forEach(theme => theme.setup?.());
    favoriteThemes = normalizeFavorites(readSetting('nosleep-favorite-themes'));
    renderThemePicker();
    const saved = readSetting('nosleep-theme');
    setTheme(themes.has(saved) ? saved : themes.keys().next().value);
    themes.forEach(theme => theme.ready?.());
    renderMotion();
    displayOptions.forEach(option => {
      option.checked = readSetting(`nosleep-show-${option.dataset.display}`) !== 'false';
      renderDisplay(option);
      option.addEventListener('change', () => {
        renderDisplay(option);
        saveSetting(`nosleep-show-${option.dataset.display}`, String(option.checked));
      });
    });
    scheduleUpdates();
    renderState();
  }
  document.addEventListener('DOMContentLoaded', start);

  const NOT_EMPTY_SPACE = 'button, a, input, textarea, select, label, summary, details, dialog, form, [role="button"], [role="link"], [contenteditable], #manual-copy, .controls';
  const app = {
    // Register a theme. See docs/adding-a-theme.md for the fields.
    theme(name, theme) {
      if (themes.has(name)) throw new Error(`Theme "${name}" is already registered.`);
      themes.set(name, { ...theme, name });
    },
    random,
    message,
    state,
    sync,
    refresh: paintTime,
    sessionMs: () => sessionMs,
    isEmptySpace: target => target instanceof Element && !target.closest(NOT_EMPTY_SPACE)
  };
  return app;
})();
