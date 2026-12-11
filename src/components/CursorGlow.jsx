import { memo, useEffect, useRef } from 'react';

/* A single soft glow that trails the pointer on fine pointers only.
   The heart itself is the native CSS cursor (zero lag, pixel-perfect);
   this element is one transform write per frame while moving, and it
   parks itself the moment the pointer stops. Not mounted on touch. */
export const CursorGlow = memo(function CursorGlow() {
  const ref = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || calm.matches) return;

    const el = ref.current;
    if (!el) return;
    document.documentElement.classList.add('has-heart-cursor');

    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let raf = 0;
    let visible = false;

    const tick = () => {
      x += (tx - x) * 0.34;
      y += (ty - y) * 0.34;
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      if (Math.abs(tx - x) > 0.4 || Math.abs(ty - y) > 0.4) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const onMove = (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        visible = true;
        x = tx;
        y = ty;
        el.style.opacity = '1';
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      visible = false;
      el.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
      document.documentElement.classList.remove('has-heart-cursor');
    };
  }, []);

  return <div ref={ref} className="cursor-glow" aria-hidden="true" />;
});
