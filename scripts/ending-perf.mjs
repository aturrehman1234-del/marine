/* Which ending animation costs frames? Measures while scrolling the ending. */
import http from 'node:http';
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, statSync, rmSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const ROOT = path.resolve('dist');
const PORT = 4184;
const DEBUG_PORT = 9336;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const W = Number(process.argv[2] || 1280);
const H = Number(process.argv[3] || 800);
const CPU = Number(process.argv[4] || 1);

const MIME = { '.html': 'text/html;charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.avif': 'image/avif', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent((req.url || '/').split('?')[0]);
  let f = path.join(ROOT, p === '/' ? 'index.html' : p);
  if (!existsSync(f) || statSync(f).isDirectory()) f = path.join(ROOT, 'index.html');
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));

const profile = path.join(os.tmpdir(), `marine-end-${Date.now()}`);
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
const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
let id = 0;
const pend = new Map();
const ls = new Map();
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pend.has(m.id)) { const { res, rej } = pend.get(m.id); pend.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); }
  else if (m.method) for (const fn of ls.get(m.method) || []) fn(m.params);
};
const send = (method, params = {}) => new Promise((res, rej) => { pend.set(++id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
const once = (method, ms = 20000) => new Promise((res, rej) => {
  const t = setTimeout(() => rej(new Error('timeout ' + method)), ms);
  const fn = (p) => { clearTimeout(t); const a = ls.get(method) || []; a.splice(a.indexOf(fn), 1); res(p); };
  if (!ls.has(method)) ls.set(method, []);
  ls.get(method).push(fn);
});
await Promise.all([send('Page.enable'), send('Runtime.enable')]);

const evalx = async (expression, awaitPromise = false) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true, userGesture: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};

await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600, screenWidth: W, screenHeight: H });
await send('Emulation.setCPUThrottlingRate', { rate: CPU });
await send('Network.setCacheDisabled', { cacheDisabled: true });
const loaded = once('Page.loadEventFired').catch(() => {});
await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/` });
await loaded;
await sleep(1500);

await evalx(`document.querySelector('.cover__cta').click()`);
for (let i = 0; i < 120; i++) {
  if (!(await evalx(`!!document.querySelector('.cover')`))) break;
  await sleep(100);
}
await sleep(500);

if (process.argv.includes('--interact')) {
  // reproduce the measure sequence: heart dialog, photo dialog, voice, music
  await evalx(`document.querySelector('.heartlink')?.scrollIntoView({block:'center',behavior:'instant'}); document.querySelector('.heartlink')?.click()`);
  await sleep(400);
  await evalx(`document.querySelector('.heart-dialog')?.close()`);
  await sleep(200);
  await evalx(`document.querySelector('.polaroid')?.scrollIntoView({block:'center',behavior:'instant'}); document.querySelector('.polaroid__frame')?.click()`);
  await sleep(500);
  await evalx(`document.querySelector('.photo-dialog')?.close()`);
  await sleep(300);
  await evalx(`document.querySelector('.voice__play')?.click()`);
  await sleep(2300);
  await evalx(`document.querySelector('.music')?.click()`);
  await sleep(600);
}

if (process.argv.includes('--shots')) {
  await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  await sleep(120);
  await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  await sleep(120);
}

const stats = (a) => {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y);
  const q = (p) => +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(1);
  return { n: a.length, p50: q(0.5), p95: q(0.95), max: +s.at(-1).toFixed(1), over20: +(a.filter((d) => d > 20).length / a.length * 100).toFixed(0) };
};

// scroll from top of ending to the very bottom, like a person reading it
const scrollMeasure = async (ms = 2600) => {
  const raw = await evalx(`new Promise((resolve) => {
    const end = document.getElementById('ending');
    end.scrollIntoView({ block: 'start', behavior: 'instant' });
    const from = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    const d = [];
    let last = performance.now();
    const t0 = last;
    const step = (now) => {
      d.push(now - last); last = now;
      const p = Math.min(1, (now - t0) / ${ms});
      window.scrollTo(0, from + (max - from) * p);
      if (now - t0 < ${ms}) requestAnimationFrame(step); else resolve({ d, from, to: max, anims: document.getAnimations().filter(a => a.playState === 'running').length });
    };
    requestAnimationFrame(step);
  })`, true);
  return { ...stats(raw.d), range: [raw.from, raw.to], anims: raw.anims, first: raw.d.slice(0, 18).map((n) => Math.round(n)) };
};

const out = { viewport: { W, H, CPU }, baseline: await scrollMeasure() };
out.baseline2 = await scrollMeasure();
out.revealState = await evalx(`(() => {
  const end = document.getElementById('ending');
  return {
    liveStage: !!document.querySelector('.ending__stage.is-live'),
    liveSky: !!document.querySelector('#ending .sky.is-live'),
    running: document.getAnimations().filter(a => a.playState === 'running').map(a => a.animationName || a.transitionProperty).filter(Boolean).reduce((m, n) => (m[n] = (m[n] || 0) + 1, m), {}),
  };
})()`);

const withKill = async (css) => {
  await evalx(`(() => { const s=document.createElement('style'); s.textContent=${JSON.stringify(css)}; document.head.appendChild(s); window.__kill=s; })()`);
  await sleep(300);
  const r = await scrollMeasure(2000);
  await evalx(`window.__kill.remove()`);
  await sleep(250);
  return r;
};

out.noKids = await withKill('.end-kid{animation:none!important}');
out.noHeart = await withKill('.end-heart{animation:none!important}');
out.noGlow = await withKill('.end-glow{animation:none!important}');
out.noRise = await withKill('.end-rise{animation:none!important}');
out.noEndHearts = await withKill('#ending .float-heart{animation:none!important}');
out.noEndTwinkles = await withKill('#ending .twinkle{animation:none!important}');
out.noTwinkleScale = await withKill(
  '@keyframes twinkleFade{from{opacity:.2}to{opacity:1}}#ending .twinkle{animation-name:twinkleFade!important}',
);
out.fewerTwinkles = await withKill('#ending .twinkle:nth-child(n+6){display:none!important}');
out.noShooting = await withKill('#ending .shooting-star{display:none!important}');
out.noEndSky = await withKill('#ending .sky{display:none!important}');
out.noEndAnim = await withKill('#ending *{animation:none!important}#ending *::before{animation:none!important}');

console.log(JSON.stringify(out, null, 2));
ws.close();
chrome.kill();
server.close();
try { rmSync(profile, { recursive: true, force: true }); } catch {}
process.exit(0);
