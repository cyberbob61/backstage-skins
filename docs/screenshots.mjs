// Updates docs/*.png from a running portal. Needs Node 22+ and Chrome or Edge, no npm packages.
// Usage: node docs/screenshots.mjs [http://localhost:7008]   (set CHROME to use another browser)
// To check every page in every skin: node docs/screenshots.mjs http://localhost:3000 --check <folder> [width] [skin]
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const base = process.argv[2] ?? 'http://localhost:7008';
const port = 9333;
const [mode, folder, widthArg, onlySkin] = process.argv.slice(3);
const check = mode === '--check';
const width = check ? Number(widthArg ?? 1440) : 1440;
const out = check ? folder : dirname(fileURLToPath(import.meta.url));
const skins = ['boards', 'status', 'cluster', 'meadow', 'aurora', 'crystal', 'crystal-desktop'];
const pages = {
  home: ['/', 'main'],
  catalog: ['/catalog', '.px-table'],
  component: ['/catalog/default/component/orders', '.px-rel'],
  graph: ['/catalog-graph', '.dg-page svg'],
  create: ['/create', 'h1, h2, h3, h4'],
  settings: ['/settings', 'h1, h2, h3, h4'],
};
// File name, path, "light", "dark" or a skin id, selector to wait for.
const shots = check
  ? skins.filter(s => !onlySkin || s === onlySkin)
      .flatMap(s => Object.entries(pages).map(([name, [path, ready]]) => [`${s}-${name}`, path, s, ready]))
  : [
      ['overview-light', '/', 'light', '.px-kpis'],
      ['overview-dark', '/', 'dark', '.px-kpis'],
      ['catalog', '/catalog', 'light', '.px-table'],
      ['component', '/catalog/default/component/orders', 'light', '.px-rel'],
      ['component-dark', '/catalog/default/component/orders', 'dark', '.px-rel'],
      ...skins.flatMap(s => ['home', 'catalog'].map(name => [`skins/${s}-${name}`, pages[name][0], s, pages[name][1]])),
    ];
const browser = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find(p => p && existsSync(p));
if (!browser) throw new Error('Chrome or Edge not found, set CHROME');

const sleep = ms => new Promise(r => setTimeout(r, ms));
const child = spawn(browser, [
  '--headless=new', `--remote-debugging-port=${port}`, '--no-first-run', '--hide-scrollbars',
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'portal-shots-'))}`, 'about:blank',
], { stdio: 'ignore' });

try {
  let page;
  for (let i = 0; i < 50 && !page; i++) {
    await sleep(300);
    const list = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json()).catch(() => []);
    page = list.find(t => t.type === 'page');
  }
  if (!page) throw new Error('Browser did not start');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
  let id = 0;
  const pending = new Map();
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    pending.get(m.id)?.(m.result);
    pending.delete(m.id);
  };
  const send = (method, params = {}) =>
    new Promise(r => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });

  await send('Emulation.setDeviceMetricsOverride', { width, height: 960, deviceScaleFactor: 1.5, mobile: false });
  let preset;
  await send('Page.enable');
  for (const [name, path, theme, ready] of shots) {
    if (preset) await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: preset });
    preset = (await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('theme', '${theme}')` })).identifier;
    await send('Page.navigate', { url: base + path });
    let found = false;
    for (let i = 0; i < 60 && !found; i++) {
      await sleep(500);
      const r = await send('Runtime.evaluate', { expression: `!!document.querySelector('${ready}')` });
      found = r?.result?.value === true;
    }
    if (!found) throw new Error(`${path} did not load`);
    await sleep(1500);
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    const file = join(out, `${name}.png`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, Buffer.from(data, 'base64'));
    console.log(`${name}.png`);
  }
  ws.close();
} finally {
  child.kill();
}
