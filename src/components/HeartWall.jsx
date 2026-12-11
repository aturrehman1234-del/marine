import { memo, useEffect, useRef, useState } from 'react';
import { Girl, Boy, HeartGlyph } from './Kids.jsx';

/* ------------------------------------------------------------ illustration */

function Art({ kind }) {
  switch (kind) {
    case 'here':
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <path d="M0 118c50-12 78 4 120 4 36 0 64-10 100-6v24H0Z" fill="#fff3f7" opacity=".5" />
          <g transform="translate(74 6) scale(.6)">
            <Girl pose="phone" mood="soft" />
          </g>
          <g transform="translate(148 34)">
            <rect width="54" height="30" rx="12" fill="#fff3f7" />
            <path d="M12 30l-3 8 11-8Z" fill="#fff3f7" />
            <g fill="#e2568f">
              <circle cx="19" cy="15" r="2.4" />
              <circle cx="27" cy="15" r="2.4" />
              <circle cx="35" cy="15" r="2.4" />
            </g>
          </g>
        </svg>
      );
    case 'talk':
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <g transform="translate(30 22)">
            <rect width="96" height="44" rx="16" fill="#fff3f7" />
            <path d="M18 44l-4 11 15-11Z" fill="#fff3f7" />
            <path d="M16 22h58M16 31h40" stroke="#f0a9c2" strokeWidth="3" strokeLinecap="round" />
          </g>
          <g transform="translate(96 68)">
            <rect width="92" height="40" rx="15" fill="#ffd9e6" />
            <path d="M74 40l5 10-15-10Z" fill="#ffd9e6" />
            <path d="M14 20h54M14 28h30" stroke="#d9759a" strokeWidth="3" strokeLinecap="round" />
          </g>
          <path d="M196 60s-7-5.4-7-10.6A4.4 4.4 0 0 1 196 46a4.4 4.4 0 0 1 7 3.4c0 5.2-7 10.6-7 10.6Z" fill="#ff7fae" />
        </svg>
      );
    case 'letter':
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <g transform="translate(52 30)">
            <rect width="116" height="76" rx="8" fill="#fff3f7" />
            <path d="M0 8l58 42 58-42" fill="none" stroke="#f0a9c2" strokeWidth="3" strokeLinecap="round" />
            <path d="M58 62s-7-5.4-7-10.6A4.4 4.4 0 0 1 58 48a4.4 4.4 0 0 1 7 3.4C65 56.6 58 62 58 62Z" fill="#ff7fae" />
          </g>
          <g fill="#ffd9a3">
            <circle cx="40" cy="30" r="2" />
            <circle cx="182" cy="44" r="2.4" />
            <circle cx="170" cy="102" r="1.8" />
          </g>
        </svg>
      );
    case 'moon':
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <circle cx="110" cy="54" r="34" fill="#fff1d8" />
          <circle cx="100" cy="46" r="6" fill="#eed7c0" opacity=".5" />
          <circle cx="120" cy="62" r="8" fill="#eed7c0" opacity=".4" />
          <path d="M0 112c34-22 60-16 88 2 14 9 24 12 34 12H0Z" fill="#fff3f7" opacity=".45" />
          <path d="M220 112c-34-22-60-16-88 2-14 9-24 12-34 12h122Z" fill="#fff3f7" opacity=".3" />
          <g transform="translate(28 84) scale(.2)">
            <Girl pose="moon" mood="soft" />
          </g>
          <g transform="translate(168 84) scale(.2)">
            <Boy pose="moon" />
          </g>
          <g fill="#fff">
            <circle cx="46" cy="34" r="1.6" />
            <circle cx="180" cy="26" r="1.4" />
            <circle cx="196" cy="70" r="1.6" />
          </g>
        </svg>
      );
    case 'hug':
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <g transform="translate(8 18) scale(.44)">
            <Boy pose="wave" />
          </g>
          <g transform="translate(110 18) scale(.44) scale(-1 1) translate(-120 0)">
            <Girl pose="phone" mood="soft" />
          </g>
          <g transform="translate(110 62)">
            <path d="M0 0s-7-5.4-7-10.6A4.4 4.4 0 0 1 0-14a4.4 4.4 0 0 1 7 3.4C7-5.4 0 0 0 0Z" fill="#ff7fae" />
          </g>
        </svg>
      );
    case 'distance':
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <path d="M36 100c26-44 58-64 96-40 22 14 34 34 54 38" fill="none" stroke="#f0a9c2" strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" />
          <g transform="translate(30 74)">
            <circle r="12" fill="#ff9dc0" />
            <circle r="4.5" fill="#fff3f7" />
          </g>
          <g transform="translate(190 96)">
            <circle r="12" fill="#ffd9a3" />
            <circle r="4.5" fill="#fff3f7" />
          </g>
          <g className="art-float">
            <path d="M116 40s-4.4-3.4-4.4-6.6a2.8 2.8 0 0 1 4.4-2.1 2.8 2.8 0 0 1 4.4 2.1c0 3.2-4.4 6.6-4.4 6.6Z" fill="#ff7fae" />
          </g>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 220 140" aria-hidden="true">
          <g transform="translate(10 20) scale(.46)">
            <Girl pose="moon" mood="soft" />
          </g>
          <g transform="translate(108 20) scale(.46) scale(-1 1) translate(-120 0)">
            <Boy pose="wave" />
          </g>
          <path d="M104 72c-16-16-34-10-30 6 3 12 20 20 30 26 10-6 27-14 30-26 4-16-14-22-30-6Z" fill="#ff7fae" opacity=".9" />
          <g fill="#ffd9a3">
            <circle cx="60" cy="30" r="2" />
            <circle cx="176" cy="34" r="1.8" />
          </g>
        </svg>
      );
  }
}

/* --------------------------------------------------------------- messages */

const HEARTS = [
  { emoji: '❤️', label: 'I wish you were here.', short: 'wish you were here', kind: 'here', note: 'Every empty chair feels like it is waiting for you.' },
  { emoji: '🥺', label: 'I miss talking to you every day.', short: 'i miss talking', kind: 'talk', note: 'Not just the big conversations. The tiny ones. The silly ones.' },
  { emoji: '💌', label: 'I have a thousand things to tell you.', short: 'a thousand things', kind: 'letter', note: 'I save them all up, and then I forget where to start.' },
  { emoji: '🌙', label: 'We look at the same moon, even from different places.', short: 'the same moon', kind: 'moon', note: 'Somehow that makes the night feel a little less lonely.' },
  { emoji: '🧸', label: 'I wish I could hug you right now.', short: 'a hug', kind: 'hug', note: 'The kind of hug that fixes a whole week.' },
  { emoji: '💗', label: 'Distance cannot erase what you mean to me.', short: 'distance cannot', kind: 'distance', note: 'Miles are just numbers. This is not.' },
  { emoji: '🫂', label: 'One day, no more goodbyes through a screen.', short: 'no more goodbyes', kind: 'meet', note: 'One day it is just “see you at home.”' },
];

export const HeartWall = memo(function HeartWall({ onOpen }) {
  return (
    <div className="heartwall">
      {HEARTS.map((h, i) => (
        <button
          key={h.kind}
          type="button"
          className={`heartlink heartlink--${i % 4}`}
          onClick={() => onOpen(i)}
          aria-label={`Read the message: ${h.label}`}
          style={{ '--reveal-delay': `${i * 60}ms` }}
          data-reveal
        >
          <span className="heartlink__shape" aria-hidden="true">
            <svg viewBox="0 0 100 92" className="heartlink__svg">
              <path
                d="M50 88S4 60 4 30A23 23 0 0 1 50 16 23 23 0 0 1 96 30c0 30-46 58-46 58Z"
                fill="url(#heartFill)"
                stroke="rgba(255,255,255,.55)"
                strokeWidth="1.4"
              />
            </svg>
            <span className="heartlink__emoji">{h.emoji}</span>
          </span>
          <span className="heartlink__label">{h.short}</span>
        </button>
      ))}
    </div>
  );
});

/* ------------------------------------------------------------------ dialog */

export const HeartDialog = memo(function HeartDialog({ item, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (item && !d.open) d.showModal();
    if (!item && d.open) d.close();
  }, [item]);

  // The dialog's own `close` event is queued as a task, so it can arrive after
  // a *new* heart was tapped and wipe that card. Escape is therefore handled
  // synchronously via `cancel`, and state is the single source of truth.
  const handleClose = () => onClose();

  return (
    <dialog
      ref={ref}
      className="heart-dialog"
      aria-labelledby="heart-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) handleClose();
      }}
    >
      {item && (
        <div className="heart-dialog__card">
          <button type="button" className="heart-dialog__close" onClick={handleClose} aria-label="Close">
            <span aria-hidden="true">✕</span>
          </button>
          <div className="heart-dialog__art">
            <Art kind={item.kind} />
          </div>
          <p className="heart-dialog__emoji" aria-hidden="true">
            {item.emoji}
          </p>
          <h3 id="heart-dialog-title" className="heart-dialog__title">
            “{item.label}”
          </h3>
          <p className="heart-dialog__note">{item.note}</p>
          <p className="heart-dialog__sign">
            with love, <span className="script">Marine</span>
          </p>
          <HeartGlyph className="heart-dialog__heart" />
        </div>
      )}
    </dialog>
  );
});

export { HEARTS };
