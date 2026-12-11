/* Automated audit: loads the production build in real Chrome, drives every
   interaction, and measures LCP / CLS / long tasks / frame pacing / memory.
   Usage: node scripts/measure.mjs            (build first) */
import http from 'node:http';
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, statSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import sharp from 'sharp';

const ROOT = path.resolve('dist');
const PORT = 4181;
const DEBUG_PORT = 9333;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const SHOTS = path.resolve('perf-shots');
const URL = `http://127.0.0.1:${PORT}/`;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  let file = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
  if (!existsSync(file) || statSync(file).isDirectory()) file = path.join(ROOT, 'index.html');
  const ext = path.extname(file).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': ext === '.html' ? 'no-store' : 'public, max-age=31536000, immutable',
  });
  createReadStream(file).pipe(res);
});

await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
mkdirSync(SHOTS, { recursive: true });

/* ------------------------------------------------------------------ chrome */

const profile = path.join(os.tmpdir(), `marine-audit-${Date.now()}`);
const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    `--remote-debugging-port=${DEBUG_PORT}`,
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-sync',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--autoplay-policy=no-user-gesture-required',
    '--window-size=1440,900',
    '--force-color-profile=srgb',
    'about:blank',
  ],
  { stdio: 'ignore' },
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForDebug() {
  for (let i = 0; i < 120; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/version`);
      if (r.ok) return (await r.json()).webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error('Chrome debugger did not start');
}

class CDP {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
      } else if (msg.method) {
        for (const fn of this.listeners.get(msg.method) || []) fn(msg.params);
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }
  once(method, timeout = 20000) {
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error('timeout waiting for ' + method)), timeout);
      const fn = (p) => {
        clearTimeout(t);
        const arr = this.listeners.get(method) || [];
        const i = arr.indexOf(fn);
        if (i >= 0) arr.splice(i, 1);
        resolve(p);
      };
      this.on(method, fn);
    });
  }
}

const pageWS = await (async () => {
  await waitForDebug();
  const r = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/new?about:blank`, { method: 'PUT' });
  return (await r.json()).webSocketDebuggerUrl;
})();

const ws = new WebSocket(pageWS);
await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve, { once: true });
  ws.addEventListener('error', reject, { once: true });
});
const cdp = new CDP(ws);

const errors = [];
const netFails = [];
let currentLabel = 'run';

cdp.on('Runtime.exceptionThrown', (p) => {
  errors.push(`[${currentLabel}] EXCEPTION ${p.exceptionDetails?.exception?.description || p.exceptionDetails?.text}`);
});
cdp.on('Runtime.consoleAPICalled', (p) => {
  if (p.type === 'error' || p.type === 'warning') {
    errors.push(`[${currentLabel}] console.${p.type}: ${p.args.map((a) => a.value ?? a.description ?? '').join(' ')}`);
  }
});
cdp.on('Log.entryAdded', (p) => {
  if (p.entry.level === 'error') errors.push(`[${currentLabel}] log: ${p.entry.text} ${p.entry.url || ''}`);
});
cdp.on('Network.loadingFailed', (p) => {
  if (p.errorText !== 'net::ERR_ABORTED') netFails.push(`[${currentLabel}] ${p.errorText} ${p.type}`);
});

await Promise.all([
  cdp.send('Page.enable'),
  cdp.send('Runtime.enable'),
  cdp.send('Log.enable'),
  cdp.send('Network.enable'),
  cdp.send('Performance.enable'),
]);

const PERF_SCRIPT = `
  window.__audit = { lcp: 0, cls: 0, longtasks: [], shifts: [] };
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__audit.lcp = Math.max(window.__audit.lcp, e.startTime); })
      .observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (!e.hadRecentInput) { window.__audit.cls += e.value; window.__audit.shifts.push({ v: e.value, t: e.startTime }); } } })
      .observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__audit.longtasks.push({ start: e.startTime, dur: e.duration, name: e.name }); })
      .observe({ type: 'longtask', buffered: true });
  } catch (e) {}
  window.__eval = (fn, arg) => fn(arg);
  window.__scrollSample = (ms) => new Promise((resolve) => {
    const deltas = []; let last = performance.now(); const t0 = last;
    const max = document.documentElement.scrollHeight - innerHeight;
    const from = scrollY; const start = performance.now();
    function step(now) {
      deltas.push(now - last); last = now;
      const p = Math.min(1, (now - start) / ms);
      window.scrollTo(0, from + (max - from) * p);
      if (now - start < ms) requestAnimationFrame(step); else resolve(deltas);
    }
    requestAnimationFrame(step);
  });
`;

await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: PERF_SCRIPT });

const evaluate = async (expression) => {
  const r = await cdp.send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
    userGesture: true,
  });
  if (r.exceptionDetails) {
    throw new Error('page: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  }
  return r.result.value;
};

async function shot(name) {
  const r = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from(r.data, 'base64'));
}

async function click(selector, { touch = false } = {}) {
  const box = await evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height };
  })()`);
  if (!box) throw new Error('missing clickable: ' + selector);
  if (box.w < 2 || box.h < 2) throw new Error('zero-size clickable: ' + selector);
  if (touch) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x, y: box.y }] });
    await sleep(40);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box.x, y: box.y });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.x, y: box.y, button: 'left', clickCount: 1 });
    await sleep(30);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.x, y: box.y, button: 'left', clickCount: 1 });
  }
  await sleep(240);
}

const stats = (arr) => {
  if (!arr.length) return { n: 0 };
  const s = [...arr].sort((a, b) => a - b);
  const q = (p) => +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(2);
  return {
    n: s.length,
    p50: q(0.5),
    p95: q(0.95),
    max: +s[s.length - 1].toFixed(2),
    over16: +(arr.filter((d) => d > 16.7).length / arr.length * 100).toFixed(1),
    over50: +(arr.filter((d) => d > 50).length / arr.length * 100).toFixed(1),
  };
};

const results = {};

async function runViewport(label, opts) {
  currentLabel = label;
  const { width, height, dsf = 1, mobile = false, touch = false, cpu = 1, cold = false } = opts;
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: dsf,
    mobile,
    screenWidth: width,
    screenHeight: height,
  });
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: touch, maxTouchPoints: touch ? 5 : 1 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: cold });
  await evaluate(`window.__audit = { lcp: 0, cls: 0, longtasks: [], shifts: [] }`).catch(() => {});

  const loaded = cdp.once('Page.loadEventFired').catch(() => {});
  await cdp.send('Page.navigate', { url: URL });
  await loaded;
  await sleep(2600);

  const summary = {};
  summary.initial = await evaluate(`(() => {
    const de = document.documentElement;
    const textOverflow = [...document.querySelectorAll('h1,h2,h3,p,li,button,a,img')]
      .filter(el => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return r.width > 0 && s.position !== 'fixed' && (r.right > innerWidth + 1 || r.left < -1);
      })
      .slice(0, 8)
      .map(el => (el.className || el.tagName) + ' @' + Math.round(el.getBoundingClientRect().right));
    return {
      lcp: Math.round(window.__audit.lcp),
      cls: +window.__audit.cls.toFixed(4),
      longtasks: window.__audit.longtasks.length,
      longtaskMs: Math.round(window.__audit.longtasks.reduce((a, b) => a + b.dur, 0)),
      docH: de.scrollHeight,
      overflowX: de.scrollWidth - de.clientWidth,
      textOverflow,
      fontsReady: document.fonts ? document.fonts.status : 'n/a',
      cssPX: getComputedStyle(document.querySelector('.cover')).overflowY,
      cover: (() => { const c = document.querySelector('.cover'); return c ? { scrollH: c.scrollHeight, clientH: c.clientHeight, clipped: c.scrollHeight > c.clientHeight + 2 } : null; })(),
      cursor: (() => { const s = getComputedStyle(document.querySelector('.cover__cta')); return s.cursor.slice(0, 60); })(),
      media: { hover: matchMedia('(hover: hover)').matches, fine: matchMedia('(pointer: fine)').matches },
    };
  })()`);
  await shot(`${label}-01-cover`);

  // open the heart
  await click('.cover__cta', { touch });
  // the site renders behind the cover, then the cover fades; wait for it to go
  await evaluate(
    `new Promise((resolve) => {
      const t0 = performance.now();
      const tick = () => {
        if (!document.querySelector('.cover') || performance.now() - t0 > 7000) resolve(true);
        else setTimeout(tick, 60);
      };
      tick();
    })`,
    true,
  );
  await sleep(300);
  summary.afterOpen = await evaluate(`(() => ({
    coverGone: !document.querySelector('.cover'),
    mainInert: document.getElementById('main')?.inert ?? null,
    scrollY: Math.round(scrollY),
    prologueVisible: (() => { const r = document.querySelector('.prologue')?.getBoundingClientRect(); return r ? r.top < innerHeight : false; })(),
    musicButton: (() => { const r = document.querySelector('.music')?.getBoundingClientRect(); return r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } : null; })(),
    song: (() => {
      const e = performance.getEntriesByType('resource').find((r) => /the-rose\\.mp3|our-song/.test(r.name));
      return e ? { file: new URL(e.name).pathname, bytes: e.transferSize, duration: Math.round(e.duration) } : null;
    })(),
  }))()`);
  await shot(`${label}-02-prologue`);

  // open the envelope
  await click('.env__body', { touch });
  await sleep(1800);
  summary.letter = await evaluate(`(() => {
    const letter = document.querySelector('.letter');
    if (!letter) return { exists: false };
    const img = letter.querySelector('.polaroid img');
    return {
      exists: true,
      paragraphs: letter.querySelectorAll('.letter__body p').length,
      imgLoaded: !!img && img.complete && img.naturalWidth > 0,
      imgSrc: img ? new URL(img.currentSrc).pathname : null,
      imgNatural: img ? img.naturalWidth + 'x' + img.naturalHeight : null,
      letterWidth: Math.round(letter.getBoundingClientRect().width),
    };
  })()`);
  // scroll photo into view for the shot
  await evaluate(`document.querySelector('.polaroid')?.scrollIntoView({ block: 'center', behavior: 'instant' })`);
  await sleep(700);
  await shot(`${label}-03-letter-photo`);

  // open the larger photo
  await click('.polaroid__frame', { touch });
  await sleep(600);
  summary.photoDialog = await evaluate(`(() => {
    const d = document.querySelector('.photo-dialog');
    const img = d?.querySelector('img');
    return { open: !!d?.open, imgLoaded: !!img && img.naturalWidth > 0, w: img?.naturalWidth, h: img?.naturalHeight };
  })()`);
  await shot(`${label}-04-photo-large`);
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await sleep(350);

  // every heart opens its own message
  summary.hearts = await evaluate(`(async () => {
    const out = [];
    const buttons = [...document.querySelectorAll('.heartlink')];
    for (const b of buttons) {
      b.scrollIntoView({ block: 'center', behavior: 'instant' });
      await new Promise(r => setTimeout(r, 60));
      b.click();
      await new Promise(r => setTimeout(r, 120));
      const d = document.querySelector('.heart-dialog');
      out.push({ open: !!d?.open, title: (d?.querySelector('.heart-dialog__title')?.textContent || '').slice(0, 46) });
      d?.close();
      await new Promise(r => setTimeout(r, 80));
    }
    return out;
  })()`);
  await evaluate(`document.querySelector('.heartlink:nth-child(5)')?.scrollIntoView({ block: 'center', behavior: 'instant' })`);
  await sleep(400);
  await click('.heartlink:nth-child(5)', { touch });
  await sleep(500);
  await shot(`${label}-05-heart-dialog`);
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await sleep(300);

  // voice note controls
  await evaluate(`document.querySelector('#voice')?.scrollIntoView({ block: 'start', behavior: 'instant' })`);
  await sleep(500);
  await click('.voice__play', { touch });
  await sleep(2200);
  summary.voice = await evaluate(`(() => ({
    status: document.querySelector('.voice__count')?.textContent,
    current: document.querySelectorAll('.voice__line.is-current').length,
    note: document.querySelector('.voice__note')?.textContent?.slice(0, 46),
    disabled: document.querySelector('.voice__play')?.disabled,
  }))()`);
  await click('.voice__rate:nth-child(1)', { touch });
  await sleep(300);
  await shot(`${label}-06-voice`);

  // music starts on the opening gesture; verify off/on/off
  await click('.music', { touch });
  await sleep(500);
  const musicOff = await evaluate(`(() => ({
    pressed: document.querySelector('.music')?.getAttribute('aria-pressed'),
    label: document.querySelector('.music__label')?.textContent,
    cls: document.querySelector('.music')?.className,
  }))()`);
  await click('.music', { touch });
  await sleep(800);
  summary.music = await evaluate(`(() => ({
    pressed: document.querySelector('.music')?.getAttribute('aria-pressed'),
    label: document.querySelector('.music__label')?.textContent,
    cls: document.querySelector('.music')?.className,
  }))()`);
  summary.musicOff = musicOff;
  await click('.music', { touch });
  await sleep(400);

  // ending
  await evaluate(`document.querySelector('#ending')?.scrollIntoView({ block: 'start', behavior: 'instant' })`);
  await sleep(900);
  await shot(`${label}-07-ending`);

  // resume animation lifecycle + frame pacing over a full-page scroll
  const fpsDeltas = await evaluate(`window.__scrollSample(3200)`, { awaitPromise: true }).catch((e) => {
    errors.push('fps sample failed: ' + e.message);
    return [];
  });
  summary.frames = stats(fpsDeltas);
  summary.scrollAudit = await evaluate(`(() => ({
    longtasks: window.__audit.longtasks.length,
    longtaskMs: Math.round(window.__audit.longtasks.reduce((a, b) => a + b.dur, 0)),
    cls: +window.__audit.cls.toFixed(4),
    scrollY: Math.round(scrollY),
    docH: document.documentElement.scrollHeight,
    visibleSections: [...document.querySelectorAll('section[id]')].filter(s => { const r = s.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }).map(s => s.id),
  }))()`);

  const perfMetrics = await cdp.send('Performance.getMetrics');
  const m = Object.fromEntries(perfMetrics.metrics.map((x) => [x.name, x.value]));
  summary.memory = {
    jsHeapMB: +(m.JSHeapUsedSize / 1048576).toFixed(2),
    jsHeapTotalMB: +(m.JSHeapTotalSize / 1048576).toFixed(2),
    nodes: m.Nodes,
    layouts: m.LayoutCount,
    styleRecalcs: m.RecalcStyleCount,
    documents: m.Documents,
  };
  summary.heapAfterGC = await evaluate(`(performance.memory ? Math.round(performance.memory.usedJSHeapSize/1048576) : null)`).catch(() => null);

  results[label] = summary;
}

await runViewport('mobile360', { width: 360, height: 800, dsf: 3, mobile: true, touch: true, cpu: 4, cold: true });
await runViewport('desktop1280', { width: 1280, height: 800, dsf: 1, mobile: false, touch: false, cpu: 1 });
await runViewport('small320', { width: 320, height: 640, dsf: 2, mobile: true, touch: true, cpu: 6, cold: true });

const keep = process.env.ONLY;
if (keep) {
  for (const key of Object.keys(results)) if (key !== keep) delete results[key];
}

/* --------------------------------------------------- photo authenticity */

let photoCheck = {};
try {
  const srcPath =
    'C:/Users/REHMIN/AppData/Local/Packages/5319275A.WhatsAppDesktop_cv1g1gvanyjgm/LocalState/sessions/C27631FD1B10098A7133709E7A632695C5DD55D8/transfers/2026-49/WhatsApp Image 2026-12-06 at 2.43.18 PM.jpeg';
  const statsOf = async (p) => {
    const s = await sharp(p).stats();
    const meta = await sharp(p).metadata();
    return { w: meta.width, h: meta.height, mean: s.channels.slice(0, 3).map((c) => Math.round(c.mean)) };
  };
  const src = await statsOf(srcPath);
  const webp = await statsOf('dist/memory/memory-720.webp');
  const avif = await statsOf('dist/memory/memory-720.avif');
  photoCheck = { src, webp, avif, sameSize: src.w === webp.w && src.h === webp.h };
} catch (e) {
  photoCheck = { error: e.message };
}

console.log('\n================ MARINE PERFORMANCE AUDIT ================\n');
console.log(JSON.stringify({ results, photoCheck, errors, netFails }, null, 2));
writeFileSync('perf-report.json', JSON.stringify({ results, photoCheck, errors, netFails }, null, 2));

ws.close();
chrome.kill();
server.close();
try {
  rmSync(profile, { recursive: true, force: true });
} catch {}
process.exit(0);
