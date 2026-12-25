// Checks one theme in a real browser: running animations in each state and main-thread load.
// Usage (from scripts/, after `npm install` once): node measure-theme.mjs <theme> [--shots]
// Uses the installed Chrome (or Edge), so no browser download is needed.
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const theme = process.argv[2];
const shots = process.argv.includes('--shots');
if (!theme) { console.error('Usage: node measure-theme.mjs <theme> [--shots]'); process.exit(2); }

const here = dirname(fileURLToPath(import.meta.url));
const url = pathToFileURL(resolve(here, '..', 'index.html')).href;
const LIMIT = 5;

async function launch() {
  for (const channel of ['chrome', 'msedge']) {
    try { return await chromium.launch({ channel }); } catch { /* try the next one */ }
  }
  throw new Error('No Chrome or Edge found.');
}

const browser = await launch();
const results = [];
const check = (name, ok, detail = '') => { results.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); };

const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await context.addInitScript(t => {
  localStorage.clear();
  localStorage.setItem('nosleep-theme', t);
  const lock = { release: async () => {}, addEventListener() {} };
  try { Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => lock } }); } catch {}
}, theme);

const page = await context.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.goto(url);

const running = () => page.evaluate(t => document.getAnimations().filter(a => a instanceof CSSAnimation && a.playState === 'running' && a.effect.target.closest(`#${t}-scene`)).length, theme);
const shot = name => shots && page.screenshot({ path: resolve(here, '..', `.${theme}-${name}.png`) });

check('theme is applied', await page.evaluate(t => document.documentElement.dataset.theme === t, theme));
check('rest: nothing runs', (await running()) === 0, `(${await running()})`);
await shot('rest');

await page.click('#toggle');
await page.waitForTimeout(3000);
const awake = await running();
check('awake: animations run', awake > 0, `(${awake})`);
await shot('awake');

const cdp = await context.newCDPSession(page);
await cdp.send('Performance.enable');
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
const task = async () => (await cdp.send('Performance.getMetrics')).metrics.find(m => m.name === 'TaskDuration').value;
const t0 = await task();
await page.waitForTimeout(6000);
const busy = ((await task() - t0) / 6) * 100;
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
check(`awake: main thread under ${LIMIT}% at 4x throttle`, busy < LIMIT, `(${busy.toFixed(2)}%)`);

await page.click('#motion');
check('stillness: nothing runs', (await running()) === 0);
await shot('still');
await page.click('#motion');

await page.click('#pebble');
await page.click('[data-display="scenery"]');
check('scenery hidden: nothing runs', (await running()) === 0, '');
await shot('noscene');
await page.click('[data-display="scenery"]');
await page.keyboard.press('Escape');

const hide = v => page.evaluate(v => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v });
  document.dispatchEvent(new Event('visibilitychange'));
}, v);
await hide('hidden');
check('hidden page: nothing runs', (await running()) === 0);
await hide('visible');

const other = await page.evaluate(t => {
  const b = [...document.querySelectorAll('[data-theme]')].find(e => e.dataset.theme !== t && e.tagName === 'BUTTON');
  b?.click(); return !!b;
}, theme);
await page.waitForTimeout(500);
check('other theme: nothing from this theme runs', !other || (await page.evaluate(t => document.getAnimations().filter(a => a.playState === 'running' && a.effect?.target?.closest?.(`#${t}-scene`)).length, theme)) === 0);

check('no page errors', errors.length === 0, errors.join(' | '));
await browser.close();
process.exit(results.every(Boolean) ? 0 : 1);
