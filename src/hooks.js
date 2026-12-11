import { useEffect, useState } from 'react';

/* One observer reveals blocks once; a second one pauses decorative loops that
   are off-screen. Neither runs per frame, and both are disconnected on unmount. */
export function useReveal() {
  useEffect(() => {
    const revealEls = document.querySelectorAll('[data-reveal]');
    const animEls = document.querySelectorAll('[data-anim]');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (calm) {
      revealEls.forEach((el) => el.classList.add('in-view'));
      return;
    }

    const revealIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            revealIO.unobserve(entry.target);
          }
        }
      },
      { threshold: 0, rootMargin: '0px 0px -10% 0px' },
    );

    const animIO = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('is-live', entry.isIntersecting);
        }
      },
      { threshold: 0, rootMargin: '140px 0px 140px 0px' },
    );

    revealEls.forEach((el) => revealIO.observe(el));
    animEls.forEach((el) => animIO.observe(el));

    return () => {
      revealIO.disconnect();
      animIO.disconnect();
    };
  }, []);
}

/* Freeze every CSS animation while the tab is in the background. */
export function useVisibilityPause() {
  useEffect(() => {
    const apply = () => document.documentElement.classList.toggle('is-hidden', document.hidden);
    apply();
    document.addEventListener('visibilitychange', apply);
    return () => document.removeEventListener('visibilitychange', apply);
  }, []);
}

export function useLockScroll(locked) {
  useEffect(() => {
    if (!locked) return;
    const { body } = document;
    body.classList.add('is-locked');
    return () => body.classList.remove('is-locked');
  }, [locked]);
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}
