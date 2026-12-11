import { memo, useEffect, useRef } from 'react';
import { HeartGlyph, Girl, Boy } from './Kids.jsx';

/* Deterministic PRNG so the sky looks hand-placed and never re-shuffles. */
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TWINKLES = (() => {
  const r = mulberry32(7);
  return Array.from({ length: 8 }, () => ({
    left: (r() * 96 + 2).toFixed(2) + '%',
    top: (r() * 72 + 2).toFixed(2) + '%',
    size: (r() * 1.6 + 1.8).toFixed(2) + 'px',
    dur: (r() * 4 + 3.2).toFixed(2) + 's',
    delay: (r() * 6).toFixed(2) + 's',
  }));
})();

const HEARTS = (() => {
  const r = mulberry32(21);
  return Array.from({ length: 9 }, () => ({
    x: (r() * 94 + 2).toFixed(2) + '%',
    w: Math.round(r() * 15 + 10) + 'px',
    dur: (r() * 12 + 17).toFixed(1) + 's',
    delay: (-r() * 30).toFixed(1) + 's',
    drift: Math.round(r() * 80 - 40) + 'px',
    peak: (r() * 0.3 + 0.28).toFixed(2),
  }));
})();

/* ------------------------------------------------------------------ stars */

export const Starfield = memo(function Starfield({ density = 1, seed = 3 }) {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d', { alpha: true });
    let w = 0;
    let h = 0;
    let raf = 0;

    const paint = () => {
      const rect = cv.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = rect.width;
      h = rect.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // a faint band of galaxy light
      const band = ctx.createLinearGradient(0, h * 0.1, w * 0.9, h * 0.75);
      band.addColorStop(0, 'rgba(120,110,220,0)');
      band.addColorStop(0.45, 'rgba(150,120,220,0.09)');
      band.addColorStop(0.55, 'rgba(255,170,210,0.06)');
      band.addColorStop(1, 'rgba(120,110,220,0)');
      ctx.save();
      ctx.translate(w * 0.5, h * 0.25);
      ctx.rotate(-0.38);
      ctx.fillStyle = band;
      ctx.fillRect(-w, -h * 0.16, w * 2, h * 0.32);
      ctx.restore();

      const count = Math.min(280, Math.round(((w * h) / 3400) * density));
      const rnd = mulberry32(seed * 977 + count);
      const palette = ['#ffffff', '#e6eeff', '#ffe8d6', '#ffd9e8', '#d9e4ff'];
      const colors = palette.map((c) => {
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 5);
        g.addColorStop(0, c);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        return g;
      });

      for (let i = 0; i < count; i++) {
        const x = rnd() * w;
        const y = rnd() * h * 0.94;
        const radius = rnd() < 0.82 ? rnd() * 0.75 + 0.35 : rnd() * 1.15 + 0.8;
        const alpha = rnd() * 0.55 + 0.3;
        const ci = Math.floor(rnd() * palette.length);

        if (radius > 1.05) {
          ctx.globalAlpha = alpha * 0.5;
          ctx.fillStyle = colors[ci];
          ctx.beginPath();
          ctx.arc(x, y, radius * 3.4, 0, 6.2832);
          ctx.fill();
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = palette[ci];
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 6.2832);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      cv.classList.add('is-painted');
    };

    // Paint after the first frame has been committed: the cover text can then
    // become the first contentful paint instead of waiting for the starfield.
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        raf = requestAnimationFrame(paint);
      });
    };
    schedule();

    let timer = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(schedule, 140);
    });
    ro.observe(cv);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      ro.disconnect();
    };
  }, [density, seed]);

  return <canvas ref={ref} className="stars-canvas" aria-hidden="true" />;
});

export const Twinkles = memo(function Twinkles() {
  return TWINKLES.map((s, i) => (
    <span
      key={i}
      className="twinkle"
      style={{ left: s.left, top: s.top, '--sz': s.size, '--dur': s.dur, '--delay': s.delay }}
    />
  ));
});

export function NightSky({ density = 1, seed = 3, shooting = false }) {
  return (
    <div className="sky" data-anim aria-hidden="true">
      <Starfield density={density} seed={seed} />
      <Twinkles />
      {shooting && (
        <>
          <span className="shooting-star" style={{ '--top': '14%', '--left': '76%', '--dur': '13s', '--delay': '4s' }} />
          <span className="shooting-star" style={{ '--top': '34%', '--left': '38%', '--dur': '17s', '--delay': '10s' }} />
        </>
      )}
    </div>
  );
}

export const Moon = memo(function Moon({ style }) {
  return <div className="moon" style={style} aria-hidden="true" />;
});

export const FloatingHearts = memo(function FloatingHearts() {
  return (
    <div className="hearts" data-anim aria-hidden="true">
      {HEARTS.map((h, i) => (
        <span
          key={i}
          className="float-heart"
          style={{
            '--x': h.x,
            '--w': h.w,
            '--dur': h.dur,
            '--delay': h.delay,
            '--drift': h.drift,
            '--peak': h.peak,
          }}
        >
          <HeartGlyph />
        </span>
      ))}
    </div>
  );
});

/* ----------------------------------------------------------------- hills */

const CITY = [
  [120, 306], [188, 312], [240, 300], [352, 318], [470, 326], [544, 318],
  [612, 330], [700, 320], [764, 330], [860, 316], [930, 326], [1010, 318],
  [1088, 330], [1160, 322], [1236, 332], [1310, 320], [1370, 328],
];

export const Hills = memo(function Hills({ city = true }) {
  return (
    <svg className="landscape" viewBox="0 0 1440 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <path
        d="M0 296c170-62 316-40 470-8 168 34 322-44 506-30 176 13 292 66 464 44v158H0Z"
        fill="url(#hillBack)"
      />
      {city &&
        CITY.map(([x, y], i) => (
          <circle key={i} className="city-dot" cx={x} cy={y} r="1.9" fill={i % 3 ? '#ffd9a3' : '#ffb7d2'} style={{ '--delay': (i * 0.37).toFixed(2) + 's' }} />
        ))}
      <path
        d="M0 352c206-52 350 8 552 22 202 14 344-56 548-34 150 16 258 52 340 44v76H0Z"
        fill="url(#hillMid)"
      />
      <path
        d="M0 410c248-34 428 4 648 10 224 6 396-40 596-30 92 5 152 14 196 22v48H0Z"
        fill="#150c27"
      />
    </svg>
  );
});

/* Two little people, on two hills, under one sky. */
export function Horizon() {
  return (
    <div className="horizon" aria-hidden="true">
      <Hills />
      <div className="horizon__girl">
        <svg viewBox="0 0 120 172" className="horizon__svg">
          <g transform="rotate(-3 60 120)">
            <Girl pose="moon" mood="soft" />
          </g>
        </svg>
      </div>
      <div className="horizon__boy">
        <svg viewBox="0 0 120 172" className="horizon__svg">
          <Boy pose="phone" />
        </svg>
      </div>
      <svg className="horizon__arc" viewBox="0 0 1200 260" preserveAspectRatio="none">
        <path
          d="M300 190C430 60 760 60 900 178"
          fill="none"
          stroke="url(#arcStroke)"
          strokeWidth="1.6"
          strokeDasharray="2 9"
          strokeLinecap="round"
        />
        <circle cx="456" cy="107" r="2.6" fill="#ffb7d2" />
        <circle cx="600" cy="88" r="2.2" fill="#ffd9a3" opacity=".9" />
        <circle cx="744" cy="107" r="2.6" fill="#ffb7d2" />
      </svg>
    </div>
  );
}
