/* Focused diagnosis: what is the LCP element, what loads when, and what
   actually costs frames. Usage: node scripts/diag.mjs [width] [height] [cpu] */
import http from 'node:http';
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, statSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const ROOT = path.resolve('dist');
const PORT = 4182;
const DEBUG_PORT = 9334;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL = `http://127.0.0.1:${PORT}/`;
const W = Number(process.argv[2] || 1280);
const H = Number(process.argv[3] || 800);
const CPU = Number(process.argv[4] || 1);

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.webp': 'image/webp',
  '.avif': 'image/avif', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml',
};

const server = http.createServer((req, res) => {
  const p = decodeURIComponent((req.url || '/').split('?')[0]);
  let file = path.join(ROOT, p === '/' ? 'index.html' : p);
  if (!existsSync(file) || statSync(file).isDirectory()) file = path.join(ROOT, 'index.html');
  res.writeHead(200, {
    'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': 'no-store',
  });
  createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));

const profile = path.join(os.tmpdir(), `marine-diag-${Date.now()}`);
const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${DEBUG_PORT}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
  '--autoplay-policy=no-user-gesture-required', '--force-color-profile=srgb',
  `--window-size=${W},${H}`, 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let wsUrl;
for (let i = 0; i < 120 && !wsUrl; i++) {
  try {
    const r = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/new?about:blank`, { method: 'PUT' });
    if (r.ok) wsUrl = (await r.json()).webSocketDebuggerUrl;
  } catch {}
  if (!wsUrl) await sleep(250);
}
if (!wsUrl) throw new Error('no chrome');

const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => {
  ws.addEventListener('open', res, { once: true });
  ws.addEventListener('error', rej, { once: true });
});

let id = 0;
const pending = new Map();
const listeners = new Map();
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    const { res, rej } = pending.get(m.id);
    pending.delete(m.id);
    m.error ? rej(new Error(m.error.message)) : res(m.result);
  } else if (m.method) for (const fn of listeners.get(m.method) || []) fn(m.params);
};
const send = (method, params = {}) =>
  new Promise((res, rej) => {
    pending.set(++id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });
const once = (method, ms = 20000) =>
  new Promise((res, rej) => {
    const t = setTimeout(() => rej(new Error('timeout ' + method)), ms);
    const fn = (p) => { clearTimeout(t); const a = listeners.get(method) || []; a.splice(a.indexOf(fn), 1); res(p); };
    if (!listeners.has(method)) listeners.set(method, []);
    listeners.get(method).push(fn);
  });

await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Performance.enable')]);

const EVAL = `
  window.__diag = { lcp: [], cls: 0, lt: [] };
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) {
        const el = e.element;
        window.__diag.lcp.push({
          t: Math.round(e.startTime), size: e.size, tag: e.url || (el && el.tagName) || '?',
          cls: el ? (el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className) || '' : '',
          text: el ? (el.textContent || '').trim().slice(0, 40) : '',
          why: e.entryType,
        });
      }
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__diag.cls += e.value; })
      .observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__diag.lt.push({ t: Math.round(e.startTime), d: Math.round(e.duration), name: e.name, attr: e.attribution?.[0]?.name || '' }); })
      .observe({ type: 'longtask', buffered: true });
  } catch (e) {}
  window.__frames = (ms) => new Promise((resolve) => {
    const d = []; let last = performance.now(); const t0 = last;
    const step = (now) => { d.push(now - last); last = now; if (now - t0 < ms) requestAnimationFrame(step); else resolve(d); };
    requestAnimationFrame(step);
  });
`;
await send('Page.addScriptToEvaluateOnNewDocument', { source: EVAL });

const evaluate = async (expression, awaitPromise = false) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true, userGesture: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};

await send('Emulation.setDeviceMetricsOverride', {
  width: W, height: H, deviceScaleFactor: 1, mobile: W < 600, screenWidth: W, screenHeight: H,
});
await send('Emulation.setTouchEmulationEnabled', { enabled: W < 600, maxTouchPoints: W < 600 ? 5 : 1 });
await send('Emulation.setCPUThrottlingRate', { rate: CPU });
await send('Network.setCacheDisabled', { cacheDisabled: true });

const loaded = once('Page.loadEventFired').catch(() => {});
await send('Page.navigate', { url: URL });
await loaded;
await sleep(4500);

const stats = (a) => {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y);
  const q = (p) => +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(1);
  return { n: a.length, p50: q(0.5), p95: q(0.95), max: +s[s.length - 1].toFixed(1), over20ms: +(a.filter((d) => d > 20).length / a.length * 100).toFixed(0) };
};

const info = await evaluate(`(() => {
  const nav = performance.getEntriesByType('navigation')[0];
  const paints = Object.fromEntries(performance.getEntriesByType('paint').map(p => [p.name, Math.round(p.startTime)]));
  const res = performance.getEntriesByType('resource').map(r => ({
    n: r.name.split('/').pop(), t: r.initiatorType,
    start: Math.round(r.startTime), dur: Math.round(r.duration),
    size: r.transferSize, dec: r.decodedBodySize,
  }));
  const anims = document.getAnimations().map(a => ({
    name: a.animationName || a.transitionProperty || String(a.constructor.name),
    target: (() => { const e = a.effect && a.effect.target; return e ? (e.tagName + '.' + (typeof e.className === 'string' ? e.className : e.className.baseVal || '')).slice(0, 44) : 'none'; })(),
    running: a.playState === 'running',
    iter: a.effect?.getComputedTiming?.().iterations ?? null,
  }));
  return {
    lcp: window.__diag.lcp,
    cls: +window.__diag.cls.toFixed(4),
    longtasks: window.__diag.lt,
    paints,
    nav: { dcl: Math.round(nav.domContentLoadedEventEnd), load: Math.round(nav.loadEventEnd), ttfb: Math.round(nav.responseStart) },
    resources: res,
    animCount: anims.length,
    anims,
  };
})()`);

const before = await evaluate('window.__frames(2500)', true);
const frame0 = stats(before);

// attribution: kill one group at a time on the cover, measure again
const groups = [
  ['.cover__halo', '.cover__halo{animation:none!important}'],
  ['.moon', '.moon::before{animation:none!important}'],
  ['.hearts', '.float-heart{animation:none!important}'],
  ['.twinkle', '.twinkle{animation:none!important}'],
  ['.horizon', '.horizon *{animation:none!important}'],
  ['.cta-ring', '.cover__cta::after{animation:none!important}'],
  ['all-cover-anim', '.cover *{animation:none!important}.cover *::before{animation:none!important}'],
];
const attribution = {};
for (const [label, css] of groups) {
  await evaluate(`(() => { const s=document.createElement('style'); s.id='kill'; s.textContent=${JSON.stringify(css)}; document.head.appendChild(s); })()`);
  await sleep(350);
  attribution[label] = stats(await evaluate('window.__frames(1400)', true));
  await evaluate(`document.getElementById('kill')?.remove()`);
  await sleep(250);
}

// open cover
await evaluate(`document.querySelector('.cover__cta').click()`);
await sleep(1400);
const afterOpen = await evaluate('window.__frames(2000)', true);

// go to ending and sample with everything running
await evaluate(`document.getElementById('ending').scrollIntoView({behavior:'instant', block:'start'})`);
await sleep(900);
const ending = await evaluate('window.__frames(2500)', true);

// stop CSS animations only
await evaluate(`document.querySelectorAll('.is-live').forEach(e => e.classList.remove('is-live'))`);
await sleep(500);
const noCss = await evaluate('window.__frames(2000)', true);

// kill animations entirely
await evaluate(`(() => {
  const s = document.createElement('style');
  s.textContent = '*,*::before,*::after{animation:none!important;transition:none!important}';
  document.head.appendChild(s);
})()`);
await sleep(500);
const noAnim = await evaluate('window.__frames(2000)', true);

const out = {
  viewport: { W, H, CPU },
  info,
  frames: {
    coverIdle: frame0,
    coverAttribution: attribution,
    afterOpen: stats(afterOpen),
    ending: stats(ending),
    endingNoCssAnim: stats(noCss),
    endingNoAnimAtAll: stats(noAnim),
  },
  isLiveCount: await evaluate(`document.querySelectorAll('.is-live').length`),
  runningAnims: await evaluate(`document.getAnimations().filter(a => a.playState === 'running').map(a => (a.animationName || a.transitionProperty || '?') + ' → ' + ((a.effect?.target?.className || '') + '').slice(0, 30)).slice(0, 60)`),
};

console.log(JSON.stringify(out, null, 2));
writeFileSync(`diag-${W}.json`, JSON.stringify(out, null, 2));
ws.close();
chrome.kill();
server.close();
try { rmSync(profile, { recursive: true, force: true }); } catch {}
process.exit(0);
