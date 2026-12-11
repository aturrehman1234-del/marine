/* Cover-specific frame pacing, with and without a real GPU compositor.
   Usage: node scripts/cover-perf.mjs [--gpu] */
import http from 'node:http';
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, statSync, rmSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const ROOT = path.resolve('dist');
const PORT = 4183;
const DEBUG_PORT = 9335;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const GPU = process.argv.includes('--gpu');
const W = 1280;
const H = 800;

const MIME = { '.html': 'text/html;charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.avif': 'image/avif', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent((req.url || '/').split('?')[0]);
  let f = path.join(ROOT, p === '/' ? 'index.html' : p);
  if (!existsSync(f) || statSync(f).isDirectory()) f = path.join(ROOT, 'index.html');
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(PORT, '127.0.0.1', r));

const profile = path.join(os.tmpdir(), `marine-cover-${Date.now()}`);
const args = [
  '--headless=new', `--remote-debugging-port=${DEBUG_PORT}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
  '--autoplay-policy=no-user-gesture-required', '--force-color-profile=srgb',
  '--window-size=1280,800', 'about:blank',
];
if (GPU) args.push('--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--enable-zero-copy');

const chrome = spawn(CHROME, args, { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let wsUrl;
for (let i = 0; i < 120 && !wsUrl; i++) {
  try {
    const r = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/new?about:blank`, { method: 'PUT' });
    if (r.ok) wsUrl = (await r.json()).webSocketDebuggerUrl;
  } catch {}
  if (!wsUrl) await sleep(250);
}
if (!wsUrl) throw new Error('no browser');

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
await Promise.all([send('Page.enable'), send('Runtime.enable'), send('DOM.enable'), send('Performance.enable')]);

const evalx = async (expression, awaitPromise = false) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};

await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false, screenWidth: W, screenHeight: H });
await send('Network.setCacheDisabled', { cacheDisabled: true });
const loaded = once('Page.loadEventFired').catch(() => {});
await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/` });
await loaded;
await sleep(3500);

const stats = (a) => {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y);
  const q = (p) => +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(1);
  return { n: a.length, p50: q(0.5), p95: q(0.95), max: +s.at(-1).toFixed(1), over20: +(a.filter((d) => d > 20).length / a.length * 100).toFixed(0) };
};

const frames = async (ms = 2000) => stats(await evalx(`new Promise(res=>{const d=[];let last=performance.now(),t0=last;function s(n){d.push(n-last);last=n;if(n-t0<${ms})requestAnimationFrame(s);else res(d)}requestAnimationFrame(s)})`, true));

const gpuInfo = await (async () => {
  // GPU facts from the page, enough to tell software from hardware compositing
  return evalx(`(() => {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl');
    const dbg = gl && gl.getExtension('WEBGL_debug_renderer_info');
    return { renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'n/a', vendor: dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : 'n/a' };
  })()`);
})();

const scenarios = {};
scenarios.baseline = await frames();

const kill = async (css, ms = 1500) => {
  await evalx(`(() => { const s=document.createElement('style'); s.id='k'; s.textContent=${JSON.stringify(css)}; document.head.appendChild(s); })()`);
  await sleep(400);
  const f = await frames(ms);
  await evalx(`document.getElementById('k')?.remove()`);
  await sleep(250);
  return f;
};

scenarios.noWillChange = await kill('.cover *{will-change:auto!important}');
scenarios.noHalo = await kill('.cover__halo{display:none!important}');
scenarios.noSky = await kill('.sky{display:none!important}');
scenarios.noHorizon = await kill('.horizon{display:none!important}');
scenarios.noHearts = await kill('.hearts{display:none!important}');
scenarios.noMoon = await kill('.moon{display:none!important}');
scenarios.noTextBoxShadows = await kill('.cover__name{text-shadow:none!important}');
scenarios.noAnimAll = await kill('.cover *{animation:none!important}.cover *::before{animation:none!important}');

// now from noAnimAll, add back one group at a time
const addBack = async (css, ms = 1500) => {
  await evalx(`(() => { const s=document.createElement('style'); s.id='k'; s.textContent=${JSON.stringify(css)}; document.head.appendChild(s); })()`);
  await sleep(300);
  const f = await frames(ms);
  await evalx(`document.getElementById('k')?.remove()`);
  await sleep(200);
  return f;
};
await evalx(`(() => { const s=document.createElement('style'); s.id='basekill'; s.textContent='.cover *{animation:none!important}.cover *::before{animation:none!important}'; document.head.appendChild(s); })()`);
await sleep(400);
scenarios.onlyHalo = await addBack('.cover__halo{animation:halo-breathe 12s ease-in-out infinite alternate!important}');
scenarios.onlyHearts = await addBack('.float-heart{animation:float-up 22s linear infinite!important}');
scenarios.onlyTwinkles = await addBack('.twinkle{animation:twinkle 5s ease-in-out infinite alternate!important}');
scenarios.onlyCity = await addBack('.city-dot{animation:city-glow 6s ease-in-out infinite alternate!important}');
scenarios.onlyKids = await addBack('.horizon__girl{animation:kid-bob 6.5s ease-in-out infinite!important}.horizon__boy{animation:kid-bob 7.6s ease-in-out .8s infinite!important}');
await evalx(`document.getElementById('basekill')?.remove()`);

console.log(JSON.stringify({ gpu: GPU, gpuInfo, scenarios }, null, 2));
ws.close();
chrome.kill();
server.close();
try { rmSync(profile, { recursive: true, force: true }); } catch {}
process.exit(0);
