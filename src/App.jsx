import {
  Suspense,
  lazy,
  memo,
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import Cover from './components/Cover.jsx';
import { CursorGlow } from './components/CursorGlow.jsx';
import { createAmbient } from './lib/ambient.js';
import { useVisibilityPause, useLockScroll, useReducedMotion } from './hooks.js';

/* The cover must be the only thing in the first paint. Everything after it is
   a second chunk: prefetched while she reads the cover, mounted on "open". */
const Site = lazy(() => import('./Site.jsx'));

const GlobalDefs = memo(function GlobalDefs() {
  return (
    <svg className="global-defs" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="hillBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d1e52" />
          <stop offset="1" stopColor="#241134" />
        </linearGradient>
        <linearGradient id="hillMid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1440" />
          <stop offset="1" stopColor="#1b0e2c" />
        </linearGradient>
        <linearGradient id="arcStroke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ff9dc0" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ffd9e6" />
          <stop offset="1" stopColor="#ff9dc0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="heartFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffc2d8" />
          <stop offset="1" stopColor="#e2568f" />
        </linearGradient>
      </defs>
    </svg>
  );
});

function SiteFallback() {
  return (
    <div className="site-fallback" aria-hidden="true">
      <span className="site-fallback__heart">❤</span>
    </div>
  );
}

export default function App() {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState('cover');
  const [opening, setOpening] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [coverGone, setCoverGone] = useState(false);
  const [siteReady, setSiteReady] = useState(false);
  const [musicOn, setMusicOn] = useState(false);

  const audioRef = useRef(null);
  const leaveTimer = useRef(0);
  const openingRef = useRef(false);

  useVisibilityPause();
  useLockScroll(!coverGone);

  // Warm the rest of the site in the background, after the cover can paint.
  useEffect(() => {
    const warm = () => {
      import('./Site.jsx').catch(() => {});
    };
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(warm, { timeout: 1400 });
      return () => window.cancelIdleCallback(id);
    }
    const t = window.setTimeout(warm, 700);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(
    () => () => {
      window.clearTimeout(leaveTimer.current);
      audioRef.current?.dispose();
      audioRef.current = null;
    },
    [],
  );

  // The site has painted behind the cover: now it is safe to fade the cover.
  // The heavy first render can never stutter the transition because it is
  // finished before the first frame of the fade.
  useEffect(() => {
    if (!siteReady || leaving || coverGone) return;
    if (reduced) {
      setCoverGone(true);
      return;
    }
    setLeaving(true);
    leaveTimer.current = window.setTimeout(() => setCoverGone(true), 900);
  }, [siteReady, leaving, coverGone, reduced]);

  // Focus the page only once the cover is actually out of the way.
  useEffect(() => {
    if (!coverGone) return;
    const raf = requestAnimationFrame(() => {
      document.getElementById('main')?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(raf);
  }, [coverGone]);

  const startMusic = useCallback(() => {
    if (!audioRef.current) audioRef.current = createAmbient();
    const ambient = audioRef.current;
    if (!ambient) return;
    ambient.start();
    setMusicOn(true);
  }, []);

  const toggleMusic = useCallback(() => {
    if (!audioRef.current) audioRef.current = createAmbient();
    const ambient = audioRef.current;
    if (!ambient) return;
    if (musicOn) {
      ambient.stop();
      setMusicOn(false);
    } else {
      ambient.start();
      setMusicOn(true);
    }
  }, [musicOn]);

  const openSite = useCallback(() => {
    if (openingRef.current || phase !== 'cover') return;
    openingRef.current = true;
    // This click is the user gesture: the one place audio is allowed to start.
    startMusic();
    setOpening(true);
    // Concurrent render: interruptible, so the cover keeps animating while
    // the rest of the page is being built behind it.
    startTransition(() => setPhase('site'));
  }, [phase, startMusic]);

  const handleSiteReady = useCallback(() => setSiteReady(true), []);

  return (
    <>
      <GlobalDefs />

      {phase === 'site' && (
        <Suspense fallback={<SiteFallback />}>
          <Site
            musicOn={musicOn}
            onMusicToggle={toggleMusic}
            reduced={reduced}
            onReady={handleSiteReady}
          />
        </Suspense>
      )}

      <CursorGlow />

      {!coverGone && <Cover leaving={leaving} opening={opening} onOpen={openSite} />}
    </>
  );
}
